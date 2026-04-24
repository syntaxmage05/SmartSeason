# frozen_string_literal: true

# spec/requests/api/fields_spec.rb
require "swagger_helper"

RSpec.describe "Fields API", type: :request do
  path "/api/fields" do
    get "List fields" do
      tags "Fields"
      security [bearer_auth: []]
      produces "application/json"

      parameter name: :crop_type, in: :query, type: :string, required: false,
        description: "Filter by crop type"
      parameter name: :stage, in: :query, type: :string, required: false,
        schema: { enum: ["planted", "growing", "ready", "harvested"] },
        description: "Filter by stage"
      parameter name: :status, in: :query, type: :string, required: false,
        schema: { enum: ["active", "at_risk", "completed"] },
        description: "Filter by computed status"
      parameter name: :page, in: :query, type: :integer, required: false,
        description: "Page number"
      parameter name: :per_page, in: :query, type: :integer, required: false,
        description: "Items per page"

      response "200", "fields list" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            data: {
              type: :object,
              properties: {
                fields: {
                  type: :array,
                  items: { "$ref" => "#/components/schemas/Field" }
                },
                pagination: {
                  type: :object,
                  properties: {
                    current_page: { type: :integer },
                    total_pages: { type: :integer },
                    total_count: { type: :integer },
                    per_page: { type: :integer }
                  }
                }
              }
            }
          }

        let(:Authorization) { "Bearer #{generate_token}" }
        run_test!
      end

      response "401", "unauthorized" do
        schema "$ref" => "#/components/schemas/Error"
        run_test!
      end

      response "429", "rate limited" do
        schema "$ref" => "#/components/schemas/Error"
        run_test! if false # Skip by default, enable if testing rate limiting
      end
    end

    post "Create field" do
      tags "Fields"
      security [bearer_auth: []]
      consumes "application/json"
      produces "application/json"

      parameter name: :field, in: :body, schema: {
        type: :object,
        properties: {
          name: { type: :string, example: "New Corn Field" },
          crop_type: { type: :string, example: "Corn" },
          planting_date: { type: :string, format: "date", example: "2026-04-24" },
          current_stage: { type: :string, enum: ["planted", "growing", "ready", "harvested"], default: "planted" }
        },
        required: ["name", "crop_type", "planting_date"]
      }

      response "201", "field created" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            message: { type: :string },
            data: {
              type: :object,
              properties: {
                field: { "$ref" => "#/components/schemas/Field" }
              }
            }
          }

        let(:Authorization) { "Bearer #{generate_admin_token}" }
        let(:field) { { name: "Test Field", crop_type: "Wheat", planting_date: "2026-04-24" } }
        run_test!
      end

      response "422", "invalid parameters" do
        schema "$ref" => "#/components/schemas/Error"

        let(:Authorization) { "Bearer #{generate_admin_token}" }
        let(:field) { { name: "" } }
        run_test!
      end

      response "403", "forbidden - not admin" do
        schema "$ref" => "#/components/schemas/Error"

        let(:Authorization) { "Bearer #{generate_agent_token}" }
        let(:field) { { name: "Test Field", crop_type: "Wheat", planting_date: "2026-04-24" } }
        run_test!
      end
    end
  end

  path "/api/fields/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Get field details" do
      tags "Fields"
      security [bearer_auth: []]
      produces "application/json"

      response "200", "field details" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            data: {
              type: :object,
              properties: {
                field: { "$ref" => "#/components/schemas/Field" }
              }
            }
          }

        let(:id) { create(:field).id }
        let(:Authorization) { "Bearer #{generate_admin_token}" }
        run_test!
      end

      response "404", "field not found" do
        schema "$ref" => "#/components/schemas/Error"

        let(:id) { 999 }
        let(:Authorization) { "Bearer #{generate_admin_token}" }
        run_test!
      end
    end

    put "Update field" do
      tags "Fields"
      security [bearer_auth: []]
      consumes "application/json"
      produces "application/json"

      parameter name: :field_params, in: :body, schema: {
        type: :object,
        properties: {
          name: { type: :string },
          crop_type: { type: :string },
          planting_date: { type: :string, format: "date" },
          current_stage: { type: :string, enum: ["planted", "growing", "ready", "harvested"] }
        }
      }

      response "200", "field updated" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            message: { type: :string },
            data: {
              type: :object,
              properties: {
                field: { "$ref" => "#/components/schemas/Field" }
              }
            }
          }

        let(:id) { create(:field).id }
        let(:Authorization) { "Bearer #{generate_admin_token}" }
        let(:field_params) { { name: "Updated Field Name" } }
        run_test!
      end
    end

    delete "Delete field" do
      tags "Fields"
      security [bearer_auth: []]
      produces "application/json"

      response "200", "field deleted" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            message: { type: :string }
          }

        let(:id) { create(:field).id }
        let(:Authorization) { "Bearer #{generate_admin_token}" }
        run_test!
      end
    end
  end

  path "/api/fields/{id}/add_update" do
    parameter name: :id, in: :path, type: :integer

    post "Add field update" do
      tags "Fields"
      security [bearer_auth: []]
      consumes "application/json"
      produces "application/json"

      parameter name: :update, in: :body, schema: {
        type: :object,
        properties: {
          stage: {
            type: :string,
            enum: ["planted", "growing", "ready", "harvested"],
            description: "New stage for the field"
          },
          notes: {
            type: :string,
            description: "Observations or notes about the field",
            example: "Crops are showing good growth after recent rain"
          }
        },
        required: ["stage"]
      }

      response "201", "update recorded" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            message: { type: :string },
            data: {
              type: :object,
              properties: {
                update: { "$ref" => "#/components/schemas/FieldUpdate" }
              }
            }
          }

        let(:id) { create(:field_with_agent, agent: current_agent).id }
        let(:Authorization) { "Bearer #{generate_agent_token}" }
        let(:update) { { stage: "growing", notes: "Looking good!" } }
        run_test!
      end

      response "403", "forbidden - not assigned agent" do
        schema "$ref" => "#/components/schemas/Error"

        let(:id) { create(:field).id }
        let(:Authorization) { "Bearer #{generate_agent_token}" }
        let(:update) { { stage: "growing" } }
        run_test!
      end
    end
  end

  path "/api/fields/{id}/updates" do
    parameter name: :id, in: :path, type: :integer

    get "Get field update history" do
      tags "Fields"
      security [bearer_auth: []]
      produces "application/json"

      response "200", "update history" do
        schema type: :object,
          properties: {
            success: { type: :boolean, example: true },
            data: {
              type: :object,
              properties: {
                updates: {
                  type: :array,
                  items: { "$ref" => "#/components/schemas/FieldUpdate" }
                }
              }
            }
          }

        let(:id) { create(:field_with_updates).id }
        let(:Authorization) { "Bearer #{generate_token}" }
        run_test!
      end
    end
  end
end
