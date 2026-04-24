# frozen_string_literal: true

module AuthenticationHelper
  def login_as(user)
    token = generate_jwt_token(user)
    request.headers["Authorization"] = "Bearer #{token}"
    allow(controller).to receive(:current_user).and_return(user)
  end

  def generate_jwt_token(user)
    payload = { sub: user.id, jti: user.jti }
    JWT.encode(payload, Rails.application.credentials.secret_key_base)
  end

  def json_response
    JSON.parse(response.body)
  end
end

RSpec.configure do |config|
  config.include AuthenticationHelper, type: :controller
  config.include AuthenticationHelper, type: :request
end
