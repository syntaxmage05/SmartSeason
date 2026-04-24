# frozen_string_literal: true

# spec/swagger_helper.rb
require "rails_helper"

RSpec.configure do |config|
  config.openapi_root = Rails.root.join("swagger").to_s

  config.openapi_specs = {
    "v1/swagger.yaml" => {
      openapi: "3.0.1",
      info: {
        title: "SmartSeason Field Monitoring API",
        version: "v1",
        description: "API for tracking crop progress across multiple fields during a growing season",
        contact: {
          name: "SmartSeason Team",
          email: "dev@smartseason.com"
        }
      },
      servers: [
        {
          url: "http://localhost:3000",
          description: "Development server"
        },
        {
          url: "https://{subdomain}.smartseason.com",
          description: "Production server",
          variables: {
            subdomain: {
              default: "api"
            }
          }
        }
      ],
      components: {
        securitySchemes: {
          bearer_auth: {
            type: :http,
            scheme: :bearer,
            bearerFormat: "JWT"
          }
        },
        schemas: {
          Error: {
            type: :object,
            properties: {
              success: { type: :boolean, example: false },
              message: { type: :string, example: "Error description" },
              errors: {
                type: :array,
                items: { type: :string },
                nullable: true,
                example: ["Field name can't be blank"]
              }
            }
          },
          User: {
            type: :object,
            properties: {
              id: { type: :integer },
              name: { type: :string },
              email: { type: :string, format: "email" },
              role: { type: :string, enum: ["admin", "agent"] }
            }
          },
          Field: {
            type: :object,
            properties: {
              id: { type: :integer },
              name: { type: :string, example: "North Field" },
              crop_type: { type: :string, example: "Corn" },
              planting_date: { type: :string, format: "date", example: "2026-03-15" },
              current_stage: {
                type: :string,
                enum: ["planted", "growing", "ready", "harvested"],
                example: "growing"
              },
              computed_status: {
                type: :string,
                enum: ["active", "at_risk", "completed"],
                example: "active"
              },
              days_since_planting: { type: :integer, example: 20 },
              admin: {
                type: :object,
                properties: {
                  id: { type: :integer },
                  name: { type: :string }
                }
              },
              assigned_agents_count: { type: :integer },
              last_update_at: { type: :string, format: "date-time", nullable: true }
            }
          },
          FieldUpdate: {
            type: :object,
            properties: {
              id: { type: :integer },
              stage: { type: :string, enum: ["planted", "growing", "ready", "harvested"] },
              notes: { type: :string, nullable: true, example: "Crops are growing well" },
              agent: {
                type: :object,
                properties: {
                  id: { type: :integer },
                  name: { type: :string }
                }
              },
              created_at: { type: :string, format: "date-time" }
            }
          },
          Dashboard: {
            type: :object,
            properties: {
              summary: {
                type: :object,
                properties: {
                  total_fields: { type: :integer },
                  active_fields: { type: :integer },
                  completed_fields: { type: :integer },
                  at_risk_fields: { type: :integer }
                }
              },
              by_stage: {
                type: :object,
                properties: {
                  planted: { type: :integer },
                  growing: { type: :integer },
                  ready: { type: :integer },
                  harvested: { type: :integer }
                }
              },
              by_crop: {
                type: :object,
                additionalProperties: { type: :integer }
              },
              by_status: {
                type: :object,
                properties: {
                  active: { type: :integer },
                  at_risk: { type: :integer },
                  completed: { type: :integer }
                }
              }
            }
          }
        }
      },
      paths: {},
      security: [{ bearer_auth: [] }]
    }
  }

  config.openapi_format = :yaml
end
