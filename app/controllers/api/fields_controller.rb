# frozen_string_literal: true

class Api::FieldsController < ApplicationController
  before_action :set_field, only: [:show, :update, :destroy, :assign_agent, :remove_agent, :updates, :add_update]

  # GET /api/fields
  def index
    fields = policy_scope(Field)
      .includes(:admin, :agents, :field_updates)
      .order(created_at: :desc)

    # Optional filtering
    fields = fields.by_crop_type(params[:crop_type]) if params[:crop_type].present?
    fields = fields.by_stage(params[:stage]) if params[:stage].present?
    fields = fields.by_status(params[:status]) if params[:status].present?

    # Pagination
    page = (params[:page] || 1).to_i
    per_page = (params[:per_page] || 10).to_i
    paginated_fields = fields.page(page).per(per_page)

    render_success(
      {
        fields: paginated_fields.map { |f| field_response(f) },
        pagination: {
          current_page: paginated_fields.current_page,
          total_pages: paginated_fields.total_pages,
          total_count: paginated_fields.total_count,
          per_page: per_page
        }
      })
  end

  # GET /api/fields/:id
  def show
    authorize @field
    render_success({ field: field_detail_response(@field) })
  end

  # POST /api/fields
  def create
    @field = current_user.created_fields.new(field_params)
    authorize @field

    @field.save!
    render_success({ field: field_response(@field) }, "Field created successfully", :created)
  end

  # PATCH/PUT /api/fields/:id
  def update
    authorize @field
    @field.update!(field_params)
    render_success({ field: field_response(@field) }, "Field updated successfully")
  end

  # DELETE /api/fields/:id
  def destroy
    authorize @field
    @field.destroy!
    render_success(nil, "Field deleted successfully")
  end

  # POST /api/fields/:id/assign_agent
  def assign_agent
    authorize @field, :assign?

    agent = User.role_agent.find_by(id: params[:agent_id])
    return render_not_found("Agent") unless agent

    assignment = @field.field_assignments.find_or_initialize_by(user: agent)

    if assignment.new_record?
      assignment.save!
      render_success(nil, "#{agent.name} assigned to #{@field.name}")
    else
      render_error("Agent is already assigned to this field", :conflict)
    end
  end

  # DELETE /api/fields/:id/remove_agent
  def remove_agent
    authorize @field, :assign?

    agent = User.role_agent.find_by(id: params[:agent_id])
    return render_not_found("Agent") unless agent

    assignment = @field.field_assignments.find_by(user: agent)
    return render_not_found("Assignment") unless assignment

    assignment.destroy!
    render_success(nil, "#{agent.name} removed from #{@field.name}")
  end

  # GET /api/fields/:id/updates
  def updates
    authorize @field, :show?

    updates = @field.field_updates
      .includes(:user)
      .order(created_at: :desc)
      .page(params[:page])
      .per(params[:per_page] || 20)

    render_success(
      {
        updates: updates.map { |u| update_response(u) },
        pagination: {
          current_page: updates.current_page,
          total_pages: updates.total_pages,
          total_count: updates.total_count
        }
      })
  end

  # POST /api/fields/:id/add_update
  def add_update
    authorize @field, :add_update?

    update = @field.field_updates.new(update_params)
    update.user = current_user

    if update.save
      render_success(
        { update: update_response(update) },
        "Update recorded successfully",
        :created
      )
    else
      render_error("Failed to record update", :unprocessable_entity, update.errors.full_messages)
    end
  end

  private

    def set_field
      @field = Field.find(params[:id])
    end

    def field_params
      params.require(:field).permit(:name, :crop_type, :planting_date, :current_stage)
    end

    def update_params
      params.require(:field_update).permit(:stage, :notes)
    end

    # Response builders
    def field_response(field)
      {
        id: field.id,
        name: field.name,
        crop_type: field.crop_type,
        planting_date: field.planting_date,
        current_stage: field.current_stage,
        computed_status: field.computed_status,
        days_since_planting: field.days_since_planting,
        admin: {
          id: field.admin.id,
          name: field.admin.name
        },
        assigned_agents_count: field.agents.count,
        last_update_at: field.last_update&.created_at
      }
    end

    def field_detail_response(field)
      field_response(field).merge(
        assigned_agents: field.agents.map { |a|
          { id: a.id, name: a.name, email: a.email }
        },
        recent_updates: field.field_updates
          .order(created_at: :desc)
          .limit(5)
          .map { |u| update_response(u) }
      )
    end

    def update_response(update)
      {
        id: update.id,
        stage: update.stage,
        notes: update.notes,
        agent: {
          id: update.user.id,
          name: update.user.name
        },
        created_at: update.created_at
      }
    end
end
