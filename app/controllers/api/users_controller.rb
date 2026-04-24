  # frozen_string_literal: true

  class Api::UsersController < ApplicationController
    before_action :authorize_admin, only: [:index, :agents]

    # GET /api/users
    def index
      users = User.all
      render json: {
        success: true,
        data: {
          users: users.map { |u| user_response(u) }
        }
      }
    end

    # GET /api/users/agents
    def agents
      agents = User.role_agent.includes(:assigned_fields)

      render json: {
        success: true,
        data: {
          agents: agents.map do |agent|
            {
              id: agent.id,
              name: agent.name,
              email: agent.email,
              assigned_fields_count: agent.assigned_fields.count,
              active_fields_count: agent.assigned_fields.active.count,
              recent_updates_count: agent.field_updates.where("created_at >= ?", 1.week.ago).count
            }
          end
        }
      }
    end

    # GET /api/users/:id
    def show
      user = if current_user.role_admin?
        User.find(params[:id])
      else
        current_user
      end

      render json: {
        success: true,
        data: {
          user: user_response(user)
        }
      }
    end

    private

      def user_response(user)
        {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      end

      def authorize_admin
        unless current_user&.role_admin?
          render json: { success: false, message: "Admin access required" }, status: :forbidden
        end
      end
  end
