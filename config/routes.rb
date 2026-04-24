# frozen_string_literal: true

Rails.application.routes.draw do
  # Swagger documentation
  mount Rswag::Ui::Engine => "/api-docs"
  mount Rswag::Api::Engine => "/api-docs"

  namespace :api do
    # Auth endpoints - ONLY these, no Devise routes
    post "auth/login", to: "auth#login"
    delete "auth/logout", to: "auth#logout"
    get "auth/me", to: "auth#me"

    # Dashboard
    get "dashboard", to: "dashboard#summary"

    # Fields
    resources :fields do
      member do
        post :assign_agent
        delete :remove_agent
        get :updates
        post :add_update
      end
    end

    # Users/Agents
    resources :users, only: [:index, :show] do
      collection do
        get :agents
      end
    end
  end
end
