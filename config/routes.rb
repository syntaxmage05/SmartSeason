# frozen_string_literal: true

Rails.application.routes.draw do
  namespace :api do
    # Auth
    post "auth/login", to: "auth#login"
    delete "auth/logout", to: "auth#logout"
    get "auth/me", to: "auth#me"

    # Dashboard
    get "dashboard", to: "dashboard#summary"

    # Fields
    resources :fields do
      member do
        post :assign_agent
        get :updates
        post :add_update
      end
    end

    # Agents list (for admin)
    get "agents", to: "users#agents"
  end
end
