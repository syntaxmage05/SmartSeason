# frozen_string_literal: true

class Api::AuthController < ApplicationController
  skip_before_action :authenticate_user!, only: [:login]

  # POST /api/auth/login
  def login
    user = User.find_by(email: params[:email]&.downcase)

    unless user
      render_unauthorized("Invalid email or password")
      return
    end

    unless user.valid_password?(params[:password])
      render_unauthorized("Invalid email or password")
      return
    end

    token = generate_jwt_token(user)

    render_success(
      {
        token: token,
        user: user_response(user)
      },
      "Login successful"
    )
  end

  # GET /api/auth/me
  def me
    render_success({ user: user_response(current_user) })
  end

  # DELETE /api/auth/logout
  def logout
    current_user.update!(jti: nil)
    render_success(nil, "Logged out successfully")
  end

  private

    def generate_jwt_token(user)
      # Ensure user has a valid JTI
      user.update_column(:jti, SecureRandom.uuid) if user.jti.blank?

      payload = {
        sub: user.id,
        jti: user.jti,
        exp: 24.hours.from_now.to_i,
        iat: Time.current.to_i
      }

      JWT.encode(payload, Rails.application.credentials.secret_key_base, "HS256")
    end

    def user_response(user)
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    end
end
