# frozen_string_literal: true

class ApplicationController < ActionController::API
  include Pundit::Authorization
  include ApiResponse

  before_action :authenticate_user!

  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized
  rescue_from ActiveRecord::RecordNotFound, with: :record_not_found
  rescue_from ActiveRecord::RecordInvalid, with: :record_invalid
  rescue_from ActionController::ParameterMissing, with: :parameter_missing

  private

    def authenticate_user!
      token = request.headers["Authorization"]&.split(" ")&.last

      unless token
        render_unauthorized("Authentication token is missing")
        return
      end

      begin
        payload = JWT.decode(
          token,
          Rails.application.credentials.secret_key_base,
          true,
          algorithm: "HS256"
        ).first

        @current_user = User.find(payload["sub"])

        # JTI check - using your existing column
        unless @current_user&.jti == payload["jti"]
          render_unauthorized("Token has been revoked")
          return
        end

        sign_in(@current_user, store: false)

      rescue JWT::ExpiredSignature
        render_unauthorized("Token has expired")
      rescue JWT::DecodeError
        render_unauthorized("Invalid token")
      rescue ActiveRecord::RecordNotFound
        render_unauthorized("User not found")
      end
    end

    def current_user
      @current_user
    end

    def user_signed_in?
      current_user.present?
    end

    # Error handlers
    def user_not_authorized(exception)
      render_forbidden(exception.message || "You are not authorized to perform this action")
    end

    def record_not_found(exception)
      render_not_found(exception.model || "Resource")
    end

    def record_invalid(exception)
      render_error(
        exception.message,
        :unprocessable_entity,
        exception.record&.errors&.full_messages
      )
    end

    def parameter_missing(exception)
      render_error("Missing parameter: #{exception.param}", :bad_request)
    end
end
