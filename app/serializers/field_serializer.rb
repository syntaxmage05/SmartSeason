# frozen_string_literal: true

class FieldSerializer
  include FastJsonapi::ObjectSerializer

  attributes :id, :name, :crop_type, :planting_date, :current_stage

  attribute :computed_status do |field|
    field.computed_status
  end

  attribute :days_since_planting do |field|
    field.days_since_planting
  end

  attribute :admin_name do |field|
    field.admin.name
  end

  attribute :assigned_agents do |field|
    field.agents.map { |agent| { id: agent.id, name: agent.name } }
  end

  attribute :last_update do |field|
    update = field.last_update
    if update
      {
        date: update.created_at,
        agent: update.user.name,
        stage: update.stage
      }
    else
      nil
    end
  end
end
