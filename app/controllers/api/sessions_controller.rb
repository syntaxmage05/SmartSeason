# frozen_string_literal: true

class Api::SessionsController < Devise::SessionsController
  include ApiResponse
  respond_to :json

  # POST /api/auth/login
  def create
    self.resource = warden.authenticate!(auth_options)
    sign_in(resource_name, resource)

    render_success(
      {
        token: request.env["warden-jwt_auth.token"],
        user: {
          id: resource.id,
          name: resource.name,
          email: resource.email,
          role: resource.role
        }
      },
      "Login successful"
    )
  end

  # DELETE /api/auth/logout
  def destroy
    if current_user
      current_user.update_column(:jti, SecureRandom.uuid)
      sign_out(current_user)
      render_success(nil, "Logged out successfully")
    else
      render_unauthorized("Not logged in")
    end
  end

  private

    def respond_to_on_destroy
      head :no_content
    end

    def auth_options
      { scope: resource_name, recall: "#{controller_path}#failure" }
    end

    def failure
      render_unauthorized("Invalid email or password")
    end
end
