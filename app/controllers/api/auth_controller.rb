# frozen_string_literal: true

class Api::AuthController < ApplicationController
  kip_before_action :authenticate_user!, only: [:login]

  def login
    user = User.find_by(email: params[:email])

    if user&.valid_password?(params[:password])
      token = generate_jwt_token(user)
      render json: {
        token: token,
        user: UserSerializer.new(user).serializable_hash
      }, status: :ok
    else
      render json: { error: "Invalid email or password" }, status: :unauthorized
    end
  end

  def me
    render json: UserSerializer.new(current_user).serializable_hash
  end

  def logout
    current_user.update(jti: nil) # Revoke JWT
    render json: { message: "Logged out successfully" }
  end

  private

    def generate_jwt_token(user)
      payload = { jti: user.jti }
      Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
    end
end
