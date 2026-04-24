import client from "./client";

export const usersAPI = {
  getAgents: () => client.get("/users/agents"),
};
