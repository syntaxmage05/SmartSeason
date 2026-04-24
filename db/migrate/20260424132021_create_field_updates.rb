# frozen_string_literal: true

class CreateFieldUpdates < ActiveRecord::Migration[8.0]
  def change
    create_table :field_updates do |t|
      t.references :field, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.integer :stage, null: false
      t.text :notes
      t.timestamps
    end
    add_index :field_updates, [:field_id, :created_at]
  end
end
