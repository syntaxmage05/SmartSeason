# frozen_string_literal: true

class Api::DashboardController < ApplicationController
  def summary
    if current_user.role_admin?
      render_admin_dashboard
    else
      render_agent_dashboard
    end
  end

  private

    def render_admin_dashboard
      all_fields = Field.all

      dashboard_data = {
        total_fields: all_fields.count,
        active_fields: all_fields.where.not(current_stage: :harvested).count,
        completed_fields: all_fields.stage_harvested.count,
        at_risk_fields: all_fields.select { |f| f.computed_status == "at_risk" }.count,
        fields_by_stage: {
          planted: all_fields.stage_planted.count,
          growing: all_fields.stage_growing.count,
          ready: all_fields.stage_ready.count,
          harvested: all_fields.stage_harvested.count
        },
        fields_by_crop: all_fields.group(:crop_type).count,
        recent_updates: FieldUpdate.includes(:field, :user)
          .order(created_at: :desc)
          .limit(5)
          .map { |u| FieldUpdateSerializer.new(u).serializable_hash }
      }

      render json: dashboard_data
    end

    def render_agent_dashboard
      assigned_fields = current_user.assigned_fields

      dashboard_data = {
        total_fields: assigned_fields.count,
        active_fields: assigned_fields.where.not(current_stage: :harvested).count,
        completed_fields: assigned_fields.stage_harvested.count,
        at_risk_fields: assigned_fields.select { |f| f.computed_status == "at_risk" }.count,
        need_attention: assigned_fields.select { |f|
          f.computed_status == "at_risk" || f.stage_ready?
        }.count,
        fields_by_stage: {
          planted: assigned_fields.stage_planted.count,
          growing: assigned_fields.stage_growing.count,
          ready: assigned_fields.stage_ready.count,
          harvested: assigned_fields.stage_harvested.count
        },
        recent_updates: FieldUpdate.includes(:field)
          .where(field_id: assigned_fields.pluck(:id))
          .order(created_at: :desc)
          .limit(5)
          .map { |u| FieldUpdateSerializer.new(u).serializable_hash }
      }

      render json: dashboard_data
    end
end
