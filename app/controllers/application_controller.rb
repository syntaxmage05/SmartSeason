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
      header = request.headers["Authorization"]
      token = header&.split(" ")&.last

      if token.blank?
        render_unauthorized("Authentication token is missing")
        return
      end

      begin
        decoded = JWT.decode(token, Rails.application.credentials.secret_key_base, true, algorithm: "HS256")
        user_id = decoded[0]["sub"]
        jti = decoded[0]["jti"]

        @current_user = User.find(user_id)

        unless @current_user&.jti == jti
          render_unauthorized("Token has been revoked")
          nil
        end
      rescue JWT::ExpiredSignature
        render_unauthorized("Token has expired")
      rescue JWT::DecodeError => e
        render_unauthorized("Invalid token: #{e.message}")
      rescue ActiveRecord::RecordNotFound
        render_unauthorized("User not found")
      end
    end

    def current_user
      @current_user
    end

    def user_not_authorized(exception)
      policy_name = exception.policy.class.to_s.underscore
      message = exception.message || "You are not authorized to perform this action"
      render_forbidden(message)
    end

    def record_not_found(exception)
      render_not_found(exception.model)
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
