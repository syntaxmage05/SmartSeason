import client from "./client";

export const authAPI = {
  login: (credentials) => client.post("/auth/login", credentials),
  logout: () => client.delete("/auth/logout"),
  me: () => client.get("/auth/me"),
};
