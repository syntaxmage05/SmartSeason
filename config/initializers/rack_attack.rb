# frozen_string_literal: true

class Rack::Attack
  # Use Redis for production, memory for development
  if Rails.env.production?
    Rack::Attack.cache.store = ActiveSupport::Cache::RedisCacheStore.new(url: ENV["REDIS_URL"])
  else
    Rack::Attack.cache.store = ActiveSupport::Cache::MemoryStore.new
  end

  ### Throttle Spammy Clients ###

  # General rate limit - 300 requests per 5 minutes per IP
  throttle("req/ip", limit: 300, period: 5.minutes) do |req|
    req.ip unless req.path.start_with?("/assets")
  end

  # Stricter limit for authentication endpoints
  throttle("logins/ip", limit: 5, period: 20.seconds) do |req|
    if req.path == "/api/auth/login" && req.post?
      req.ip
    end
  end

  # Limit field updates per agent
  throttle("field_updates/ip", limit: 30, period: 1.minute) do |req|
    if req.path.match?(%r{^/api/fields/\d+/add_update}) && req.post?
      req.ip
    end
  end

  # Limit field creation per admin
  throttle("field_creation/ip", limit: 10, period: 1.minute) do |req|
    if req.path == "/api/fields" && req.post?
      req.ip
    end
  end

  ### Custom Throttle Responses ###

  # Custom response for rate-limited requests
  self.throttled_responder = lambda do |request|
    match_data = request.env["rack.attack.match_data"] || {}
    retry_after = match_data[:period] || 300

    [
      429,
      {
        "Content-Type" => "application/json",
        "Retry-After" => retry_after.to_s
      },
      [
        {
          success: false,
          message: "Rate limit exceeded. Please slow down.",
          retry_after: "#{retry_after} seconds",
          retry_after_timestamp: Time.current + retry_after.seconds
        }.to_json
      ]
    ]
  end

  ### Safelist for Development/Internal IPs ###
  safelist("allow from localhost") do |req|
    "127.0.0.1" == req.ip || "::1" == req.ip
  end
end
