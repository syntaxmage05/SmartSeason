  # frozen_string_literal: true

  class Api::FieldsController < ApplicationController
    before_action :set_field, only: [:show, :update, :destroy, :assign_agent, :remove_agent, :updates, :add_update]

    # GET /api/fields
    def index
      # Get fields based on role - MUST return ActiveRecord relation, not array
      fields = if current_user.role_admin?
        Field.all
      else
        current_user.assigned_fields
      end

      # Apply filters - using scopes that return ActiveRecord relations
      fields = fields.where(crop_type: params[:crop_type]) if params[:crop_type].present?
      fields = fields.where(current_stage: params[:stage]) if params[:stage].present?

      # For status filtering, we need to handle it differently since it's computed
      if params[:status].present?
        field_ids = fields.select { |f| f.computed_status == params[:status] }.map(&:id)
        fields = fields.where(id: field_ids)
      end

      # Order
      fields = fields.order(created_at: :desc)

      # Pagination
      page = (params[:page] || 1).to_i
      per_page = (params[:per_page] || 10).to_i
      paginated_fields = fields.page(page).per(per_page)

      render json: {
        success: true,
        data: {
          fields: paginated_fields.map { |f| field_response(f) },
          pagination: {
            current_page: paginated_fields.current_page,
            total_pages: paginated_fields.total_pages,
            total_count: paginated_fields.total_count,
            per_page: per_page
          }
        }
      }
    end

    # GET /api/fields/:id
    def show
      authorize @field
      render json: {
        success: true,
        data: {
          field: field_detail_response(@field)
        }
      }
    end

    # POST /api/fields
    def create
      @field = current_user.created_fields.new(field_params)
      authorize @field

      if @field.save
        render json: {
          success: true,
          message: "Field created successfully",
          data: { field: field_response(@field) }
        }, status: :created
      else
        render json: {
          success: false,
          message: "Validation failed",
          errors: @field.errors.full_messages
        }, status: :unprocessable_entity
      end
    end

    # PATCH/PUT /api/fields/:id
    def update
      authorize @field

      if @field.update(field_params)
        render json: {
          success: true,
          message: "Field updated successfully",
          data: { field: field_response(@field) }
        }
      else
        render json: {
          success: false,
          message: "Validation failed",
          errors: @field.errors.full_messages
        }, status: :unprocessable_entity
      end
    end

    # DELETE /api/fields/:id
    def destroy
      authorize @field
      @field.destroy
      render json: {
        success: true,
        message: "Field deleted successfully"
      }
    end

    # POST /api/fields/:id/assign_agent
    def assign_agent
      authorize @field, :assign?

      agent = User.role_agent.find_by(id: params[:agent_id])
      return render json: { success: false, message: "Agent not found" }, status: :not_found unless agent

      assignment = @field.field_assignments.find_or_initialize_by(user: agent)

      if assignment.new_record?
        assignment.save!
        render json: {
          success: true,
          message: "#{agent.name} assigned to #{@field.name}"
        }
      else
        render json: {
          success: false,
          message: "Agent already assigned to this field"
        }, status: :conflict
      end
    end

    # DELETE /api/fields/:id/remove_agent
    def remove_agent
      authorize @field, :assign?

      agent = User.role_agent.find_by(id: params[:agent_id])
      return render json: { success: false, message: "Agent not found" }, status: :not_found unless agent

      assignment = @field.field_assignments.find_by(user: agent)
      return render json: { success: false, message: "Assignment not found" }, status: :not_found unless assignment

      assignment.destroy!
      render json: {
        success: true,
        message: "#{agent.name} removed from #{@field.name}"
      }
    end

    # GET /api/fields/:id/updates
    def updates
      authorize @field, :show?

      updates = @field.field_updates
        .includes(:user)
        .order(created_at: :desc)
        .page(params[:page])
        .per(params[:per_page] || 20)

      render json: {
        success: true,
        data: {
          updates: updates.map { |u| update_response(u) },
          pagination: {
            current_page: updates.current_page,
            total_pages: updates.total_pages,
            total_count: updates.total_count
          }
        }
      }
    end

    # POST /api/fields/:id/add_update
    def add_update
      authorize @field, :add_update?

      @update = @field.field_updates.new(update_params)
      @update.user = current_user

      if @update.save
        render json: {
          success: true,
          message: "Update recorded successfully",
          data: { update: update_response(@update) }
        }, status: :created
      else
        render json: {
          success: false,
          message: "Failed to record update",
          errors: @update.errors.full_messages
        }, status: :unprocessable_entity
      end
    end

    private

      def set_field
        @field = Field.find(params[:id])
      end

      def field_params
        if params[:field].present?
          params.require(:field).permit(:name, :crop_type, :planting_date, :current_stage)
        else
          params.permit(:name, :crop_type, :planting_date, :current_page)
        end
      end

      def update_params
        if params[:field_update].present?
          params.require(:field_update).permit(:stage, :notes)
        else
          params.permit(:stage, :notes)
        end
      end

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
