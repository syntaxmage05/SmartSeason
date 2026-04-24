# frozen_string_literal: true

class ApplicationController < ActionController::API
  include Pundit::Authorization

  before_action :authenticate_user!

  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized
  rescue_from ActiveRecord::RecordNotFound, with: :not_found

  private

    def authenticate_user!
      token = request.headers["Authorization"]&.split(" ")&.last
      return render json: { error: "Unauthorized" }, status: :unauthorized unless token

      begin
        payload = Warden::JWTAuth::TokenDecoder.new.call(token)
        @current_user = User.find_by(jti: payload["sub"], jti: payload["jti"])
        render json: { error: "Unauthorized" }, status: :unauthorized unless @current_user
      rescue JWT::DecodeError
        render json: { error: "Unauthorized" }, status: :unauthorized
      end
    end

    def current_user
      @current_user
    end

    def user_not_authorized
      render json: { error: "You are not authorized to perform this action" }, status: :forbidden
    end

    def not_found
      render json: { error: "Resource not found" }, status: :not_found
    end
end
