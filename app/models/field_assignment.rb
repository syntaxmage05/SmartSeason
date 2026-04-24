# frozen_string_literal: true

class FieldAssignment < ApplicationRecord
  belongs_to :field
  belongs_to :user

  validates :user_id, uniqueness: { scope: :field_id }
  validate :user_must_be_agent

  private

    def user_must_be_agent
      unless user&.role_agent?
        errors.add(:user, "must be a field agent")
      end
    end
end
