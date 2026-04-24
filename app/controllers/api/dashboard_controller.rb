# frozen_string_literal: true

class Api::DashboardController < ApplicationController
  # GET /api/dashboard
  def summary
    if current_user.role_admin?
      render json: { success: true, data: admin_dashboard_data }
    else
      render json: { success: true, data: agent_dashboard_data }
    end
  end

  # GET /api/dashboard/statistics
  def statistics
    if current_user.role_admin?
      render json: { success: true, data: admin_statistics }
    else
      render json: { success: true, data: agent_statistics }
    end
  end

  # GET /api/dashboard/recent_activity
  def recent_activity
    updates = if current_user.role_admin?
      FieldUpdate.includes(:field, :user)
        .order(created_at: :desc)
        .limit(10)
    else
      FieldUpdate.includes(:field, :user)
        .where(field_id: current_user.assigned_fields.pluck(:id))
        .order(created_at: :desc)
        .limit(10)
    end

    render json: {
      success: true,
      data: {
        activities: updates.map do |update|
          {
            id: update.id,
            field_name: update.field.name,
            agent_name: update.user.name,
            stage: update.stage,
            notes: update.notes&.truncate(100),
            created_at: update.created_at,
            time_ago: time_ago_in_words(update.created_at)
          }
        end
      }
    }
  end

  private

    def admin_dashboard_data
      fields = Field.all
      {
        summary: {
          total_fields: fields.count,
          active_fields: fields.active.count,
          completed_fields: fields.completed.count,
          at_risk_fields: fields.select { |f| f.computed_status == "at_risk" }.count
        },
        by_stage: {
          planted: fields.where(current_stage: :planted).count,
          growing: fields.where(current_stage: :growing).count,
          ready: fields.where(current_stage: :ready).count,
          harvested: fields.where(current_stage: :harvested).count
        },
        by_crop: fields.group(:crop_type).count,
        by_status: {
          active: fields.select { |f| f.computed_status == "active" }.count,
          at_risk: fields.select { |f| f.computed_status == "at_risk" }.count,
          completed: fields.select { |f| f.computed_status == "completed" }.count
        }
      }
    end

    def agent_dashboard_data
      fields = current_user.assigned_fields
      {
        summary: {
          total_fields: fields.count,
          active_fields: fields.active.count,
          completed_fields: fields.completed.count,
          at_risk_fields: fields.select { |f| f.computed_status == "at_risk" }.count,
          needs_attention: fields.select { |f|
            f.computed_status == "at_risk" || f.stage_ready?
          }.count
        },
        by_stage: {
          planted: fields.where(current_stage: :planted).count,
          growing: fields.where(current_stage: :growing).count,
          ready: fields.where(current_stage: :ready).count,
          harvested: fields.where(current_stage: :harvested).count
        },
        by_crop: fields.group(:crop_type).count,
        by_status: {
          active: fields.select { |f| f.computed_status == "active" }.count,
          at_risk: fields.select { |f| f.computed_status == "at_risk" }.count,
          completed: fields.select { |f| f.computed_status == "completed" }.count
        }
      }
    end

    def admin_statistics
      fields = Field.all
      {
        average_days_to_harvest: calculate_average_harvest_time(fields),
        crop_distribution: fields.group(:crop_type).count,
        agent_workload: calculate_agent_workload,
        monthly_updates: FieldUpdate.group_by_month(:created_at).count
      }
    end

    def agent_statistics
      fields = current_user.assigned_fields
      {
        average_days_to_harvest: calculate_average_harvest_time(fields),
        updates_this_week: current_user.field_updates
          .where("created_at >= ?", 1.week.ago)
          .count,
        fields_needing_attention: fields.select { |f|
          f.computed_status == "at_risk" || f.stage_ready?
        }.map { |f| { id: f.id, name: f.name, status: f.computed_status, stage: f.current_stage } }
      }
    end

    def calculate_average_harvest_time(fields)
      harvested = fields.select(&:stage_harvested?)
      return 0 if harvested.empty?

      total_days = harvested.sum do |field|
        update = field.field_updates.find_by(stage: :harvested)
        next 0 unless update

        (update.created_at.to_date - field.planting_date).to_i
      end

      (total_days / harvested.count).round(1)
    end

    def calculate_agent_workload
      User.role_agent.map do |agent|
        {
          agent_id: agent.id,
          agent_name: agent.name,
          assigned_fields: agent.assigned_fields.count,
          active_fields: agent.assigned_fields.active.count,
          recent_updates: agent.field_updates.where("created_at >= ?", 1.week.ago).count
        }
      end
    end
end
