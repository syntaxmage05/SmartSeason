# frozen_string_literal: true

class FieldPolicy < ApplicationPolicy
  class Scope < Scope
    def resolve
      if user.role_admin?
        scope.all # Admins see everything
      else
        scope.joins(:field_assignments)
          .where(field_assignments: { user_id: user.id })
          .distinct # Agents see only assigned
      end
    end
  end

  def index?
    true # Both roles can see their respective fields
  end

  def show?
    user.role_admin? || record.agents.include?(user)
  end

  def create?
    user.role_admin? # Only admins create fields
  end

  def update?
    user.role_admin? # Only admins edit field details
  end

  def destroy?
    user.role_admin? # Only admins delete
  end

  def assign?
    user.role_admin? # Only admins assign agents
  end

  def add_update?
    # Only assigned agents can add updates
    !user.role_admin? && record.agents.include?(user)
  end
end
