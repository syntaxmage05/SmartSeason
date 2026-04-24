  # frozen_string_literal: true

  class Api::AuthController < ApplicationController
    skip_before_action :authenticate_user!, only: [:login]

    # POST /api/auth/login
    def login
      # Accept both formats: { email, password } and { user: { email, password } }
      credentials = params[:user] || params

      user = User.find_by(email: credentials[:email]&.downcase)

      if user&.valid_password?(credentials[:password])
        # Ensure user has JTI
        user.update_column(:jti, SecureRandom.uuid) if user.jti.blank?

        # Generate JWT token
        token = generate_jwt(user)

        render json: {
          success: true,
          message: "Login successful",
          data: {
            token: token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role
            }
          }
        }, status: :ok
      else
        render json: {
          success: false,
          message: "Invalid email or password"
        }, status: :unauthorized
      end
    end

    # GET /api/auth/me
    def me
      render json: {
        success: true,
        data: {
          user: {
            id: current_user.id,
            name: current_user.name,
            email: current_user.email,
            role: current_user.role
          }
        }
      }
    end

    # DELETE /api/auth/logout
    def logout
      current_user.update!(jti: SecureRandom.uuid)
      render json: {
        success: true,
        message: "Logged out successfully"
      }
    end

    private

      def generate_jwt(user)
        payload = {
          sub: user.id,
          jti: user.jti,
          exp: 24.hours.from_now.to_i,
          iat: Time.current.to_i,
          role: user.role
        }

        JWT.encode(payload, Rails.application.credentials.secret_key_base, "HS256")
      end
  end
