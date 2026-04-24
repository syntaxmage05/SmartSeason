# frozen_string_literal: true

class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
    :recoverable, :rememberable, :validatable, :jwt_authenticatable, jwt_revocation_strategy: self

  enum :role, {
    agent: 0,
    admin: 1
  }, prefix: true

  has_many :created_fields, class_name: "Field", foreign_key: "admin_id"
  has_many :field_assignments, dependent: :destroy
  has_many :assigned_fields, through: :field_assignments, source: :field
  has_many :field_updates, foreign_key: "user_id"

  validates :name, presence: true
  validates :email, presence: true, uniqueness: true
  validates :role, presence: true

  def self.jwt_revoked?(payload, user)
    user.jti != payload["jti"]
  end

  def self.revoke_jwt(payload, user)
    user.update_column(:jti, SecureRandom.uuid)
  end

  def field_ids_accessible
    if role_admin?
      Field.pluck(:id) # Admin sees all
    else
      assigned_fields.pluck(:id) # Agent sees assigned only
    end
  end
end
