# frozen_string_literal: true

module ApiResponse
  extend ActiveSupport::Concern

  def render_success(data = nil, message = nil, status = :ok)
    response = { success: true }
    response[:message] = message if message
    response[:data] = data if data
    render json: response, status: status
  end

  def render_error(message, status = :unprocessable_entity, errors = nil)
    response = { success: false, message: message }
    response[:errors] = errors if errors
    render json: response, status: status
  end

  def render_unauthorized(message = "Unauthorized access")
    render_error(message, :unauthorized)
  end

  def render_forbidden(message = "Access denied")
    render_error(message, :forbidden)
  end

  def render_not_found(resource = "Resource")
    render_error("#{resource} not found", :not_found)
  end
end
