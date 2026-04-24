# frozen_string_literal: true

# app/models/field_update.rb
class FieldUpdate < ApplicationRecord
  belongs_to :field
  belongs_to :user # agent who made the update

  # Use enum for stage to match Field model
  enum :stage, {
    planted: 0,
    growing: 1,
    ready: 2,
    harvested: 3
  }

  validates :stage, presence: true
  validates :user_id, presence: true
  validates :notes, length: { maximum: 1000 }, allow_blank: true

  after_create :update_field_stage
  after_create :update_field_timestamp

  private

    def update_field_stage
      # Only update if the new stage is "further along" than current
      if field.current_stage_before_type_cast < self.class.stages[stage]
        field.update_column(:current_stage, stage)
      end
    end

    def update_field_timestamp
      field.touch
    end
end
