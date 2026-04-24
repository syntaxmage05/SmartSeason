# frozen_string_literal: true

class UserSerializer
  include FastJsonapi::ObjectSerializer

  attributes :id, :name, :email, :role

  attribute :role do |user|
    user.role
  end
end
