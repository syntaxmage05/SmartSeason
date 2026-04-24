# frozen_string_literal: true

module RequestHelper
  def json_body
    JSON.parse(response.body)
  end

  def auth_headers(user)
    token = JWT.encode(
      { sub: user.id, jti: user.jti, exp: 24.hours.from_now.to_i },
      Rails.application.credentials.secret_key_base
    )
    { "Authorization" => "Bearer #{token}" }
  end
end

RSpec.configure do |config|
  config.include RequestHelper, type: :request
end
