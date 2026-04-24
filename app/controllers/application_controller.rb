# frozen_string_literal: true

class ApplicationController < ActionController::API
  include Pundit::Authorization

  before_action :authenticate_user!, unless: :skip_auth?

  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized
  rescue_from ActiveRecord::RecordNotFound, with: :record_not_found

  private

    def skip_auth?
      controller_path == "api/auth" && action_name == "login"
    end

    def authenticate_user!
      token = request.headers["Authorization"]&.split(" ")&.last

      if token.blank?
        render json: { success: false, message: "Authentication token is missing" }, status: :unauthorized
        return
      end

      begin
        payload = JWT.decode(token, Rails.application.credentials.secret_key_base, true, algorithm: "HS256").first

        @current_user = User.find(payload["sub"])

        unless @current_user&.jti == payload["jti"]
          render json: { success: false, message: "Token has been revoked" }, status: :unauthorized
          nil
        end

      rescue JWT::ExpiredSignature
        render json: { success: false, message: "Token has expired" }, status: :unauthorized
      rescue JWT::DecodeError
        render json: { success: false, message: "Invalid token" }, status: :unauthorized
      rescue ActiveRecord::RecordNotFound
        render json: { success: false, message: "User not found" }, status: :unauthorized
      end
    end

    def current_user
      @current_user
    end

    def user_not_authorized(exception)
      render json: { success: false, message: "Access denied" }, status: :forbidden
    end

    def record_not_found(exception)
      render json: { success: false, message: "Resource not found" }, status: :not_found
    end
end
