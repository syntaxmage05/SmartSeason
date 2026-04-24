# frozen_string_literal: true

Rails.application.routes.draw do
  namespace :api do
    # Auth
    post "auth/login", to: "auth#login"
    delete "auth/logout", to: "auth#logout"
    get "auth/me", to: "auth#me"

    # Dashboard
    get "dashboard", to: "dashboard#summary"
    get "dashboard/statistics", to: "dashboard#statistics"
    get "dashboard/recent_activity", to: "dashboard#recent_activity"

    # Fields with nested resources
    resources :fields do
      member do
        post :assign_agent
        delete :remove_agent
        get :updates
        post :add_update
      end

      # Collection routes
      collection do
        get :statistics
      end
    end

    # Users (for admin management)
    resources :users, only: [:index, :show] do
      collection do
        get :agents
      end
    end
  end
end
