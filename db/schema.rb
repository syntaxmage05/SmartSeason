# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2026_04_24_132021) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "field_assignments", force: :cascade do |t|
    t.bigint "field_id", null: false
    t.bigint "user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["field_id", "user_id"], name: "index_field_assignments_on_field_id_and_user_id", unique: true
    t.index ["field_id"], name: "index_field_assignments_on_field_id"
    t.index ["user_id"], name: "index_field_assignments_on_user_id"
  end

  create_table "field_updates", force: :cascade do |t|
    t.bigint "field_id", null: false
    t.bigint "user_id", null: false
    t.integer "stage", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["field_id", "created_at"], name: "index_field_updates_on_field_id_and_created_at"
    t.index ["field_id"], name: "index_field_updates_on_field_id"
    t.index ["user_id"], name: "index_field_updates_on_user_id"
  end

  create_table "fields", force: :cascade do |t|
    t.string "name", null: false
    t.string "crop_type", null: false
    t.date "planting_date", null: false
    t.integer "current_stage", default: 0, null: false
    t.bigint "admin_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["admin_id"], name: "index_fields_on_admin_id"
    t.index ["current_stage"], name: "index_fields_on_current_stage"
  end

  create_table "users", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", default: "", null: false
    t.integer "role", default: 0, null: false
    t.string "encrypted_password", default: "", null: false
    t.string "jti", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["jti"], name: "index_users_on_jti", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "field_assignments", "fields"
  add_foreign_key "field_assignments", "users"
  add_foreign_key "field_updates", "fields"
  add_foreign_key "field_updates", "users"
  add_foreign_key "fields", "users", column: "admin_id"
end
