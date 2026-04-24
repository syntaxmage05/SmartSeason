# frozen_string_literal: true

class Api::RegistrationsController < Devise::RegistrationsController
  include ApiResponse
  respond_to :json
  before_action :authorize_admin, only: [:create]

  # POST /api/auth/register
  def create
    build_resource(registration_params)

    if resource.save
      if resource.persisted?
        sign_in(resource_name, resource) if current_user.nil?

        render_success(
          { user: user_response(resource) },
          "User created successfully",
          :created
        )
      else
        render_error("Registration failed", :unprocessable_entity, resource.errors.full_messages)
      end
    else
      render_error("Registration failed", :unprocessable_entity, resource.errors.full_messages)
    end
  end

  private

    def registration_params
      params.require(:user).permit(:name, :email, :password, :password_confirmation, :role)
    end

    def user_response(user)
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    end

    def authorize_admin
      return unless current_user

      unless current_user.role_admin?
        render_forbidden("Only administrators can create users")
      end
    end
end
