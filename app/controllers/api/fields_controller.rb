# frozen_string_literal: true

class Api::FieldsController < ApplicationController
  before_action :set_field, only: [:show, :update, :destroy, :assign_agent, :updates]

  def index
    @fields = policy_scope(Field)
      .includes(:admin, :agents, :field_updates)
      .order(created_at: :desc)

    render json: FieldSerializer.new(@fields, params: { current_user: current_user }).serializable_hash
  end

  def show
    authorize @field
    render json: FieldDetailSerializer.new(@field).serializable_hash
  end

  def create
    @field = current_user.created_fields.new(field_params)
    authorize @field

    if @field.save
      render json: FieldSerializer.new(@field).serializable_hash, status: :created
    else
      render json: { errors: @field.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    authorize @field

    if @field.update(field_params)
      render json: FieldSerializer.new(@field).serializable_hash
    else
      render json: { errors: @field.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    authorize @field
    @field.destroy
    head :no_content
  end

  def assign_agent
    authorize @field, :assign?

    agent = User.role_agent.find(params[:agent_id])
    assignment = @field.field_assignments.create(user: agent)

    if assignment.persisted?
      render json: { message: "Agent assigned successfully" }
    else
      render json: { errors: assignment.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def updates
    authorize @field, :show?

    @updates = @field.field_updates
      .includes(:user)
      .order(created_at: :desc)

    render json: FieldUpdateSerializer.new(@updates).serializable_hash
  end

  def add_update
    @field = Field.find(params[:id])
    authorize @field, :add_update?

    @update = @field.field_updates.new(update_params)
    @update.user = current_user

    if @update.save
      render json: FieldUpdateSerializer.new(@update).serializable_hash, status: :created
    else
      render json: { errors: @update.errors.full_messages }, status: :unprocessable_entity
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
end
