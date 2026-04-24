# frozen_string_literal: true

class CreateFieldAssignments < ActiveRecord::Migration[8.0]
  def change
    create_table :field_assignments do |t|
      t.references :field, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.timestamps
    end
    add_index :field_assignments, [:field_id, :user_id], unique: true
  end
end
