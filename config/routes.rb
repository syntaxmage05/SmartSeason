# frozen_string_literal: true

Rails.application.routes.draw do
  namespace :api do
    # Devise with JWT - custom controllers
    devise_for :users,
      controllers: {
        sessions: "api/sessions"
      },
      path: "auth",
      path_names: {
        sign_in: "login",
        sign_out: "logout"
      },
      defaults: { format: :json }

    # Dashboard
    get "dashboard", to: "dashboard#summary"
    get "dashboard/statistics", to: "dashboard#statistics"
    get "dashboard/recent_activity", to: "dashboard#recent_activity"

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
