# frozen_string_literal: true

class Field < ApplicationRecord
  scope :active, -> { where.not(current_stage: :harvested) }
  scope :completed, -> { where(current_stage: :harvested) }

  enum :current_stage, {
    planted: 0,
    growing: 1,
    ready: 2,
    harvested: 3
  }, prefix: "stage"

  belongs_to :admin, class_name: "User"
  has_many :field_assignments, dependent: :destroy
  has_many :agents, through: :field_assignments, source: :user
  has_many :field_updates, dependent: :destroy

  validates :name, presence: true
  validates :crop_type, presence: true
  validates :planting_date, presence: true
  validates :current_stage, presence: true

  # Computed status (not stored in DB)
  def computed_status
    return "completed" if stage_harvested?
    return "at_risk" if at_risk?

    "active"
  end

  def days_since_planting
    (Date.current - planting_date).to_i
  end

  def last_update
    field_updates.order(created_at: :desc).first
  end

  private

    def at_risk?
      return false if stage_harvested?

      # 1. No updates in 7+ days
      last_update = field_updates.order(created_at: :desc).first
      if last_update && (Date.current - last_update.created_at.to_date).to_i > 7
        return true
      end

      # 2. Planted but stuck in early stages too long
      if stage_planted? && days_since_planting > 30
        return true
      end

      # 3. Growing for too long (45+ days without reaching 'ready')
      if stage_growing? && days_since_planting > 45
        return true
      end

      false
    end
end
