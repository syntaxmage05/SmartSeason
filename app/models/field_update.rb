# frozen_string_literal: true

class FieldUpdate < ApplicationRecord
  belongs_to :field
  belongs_to :user # agent who made the update

  validates :stage, presence: true
  validates :user_id, presence: true

  after_create :update_field_stage

  private

    def update_field_stage
      field.update(current_stage: stage)
    end
end
