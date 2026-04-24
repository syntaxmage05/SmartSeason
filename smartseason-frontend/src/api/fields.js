import client from "./client";

export const fieldsAPI = {
  list: (params) => client.get("/fields", { params }),
  get: (id) => client.get(`/fields/${id}`),
  create: (data) => client.post("/fields", { field: data }),
  update: (id, data) => client.put(`/fields/${id}`, { field: data }),
  delete: (id) => client.delete(`/fields/${id}`),
  assignAgent: (fieldId, agentId) =>
    client.post(`/fields/${fieldId}/assign_agent`, { agent_id: agentId }),
  removeAgent: (fieldId, agentId) =>
    client.delete(`/fields/${fieldId}/remove_agent`, {
      data: { agent_id: agentId },
    }),
  addUpdate: (fieldId, data) =>
    client.post(`/fields/${fieldId}/add_update`, { field_update: data }),
  getUpdates: (fieldId, params) =>
    client.get(`/fields/${fieldId}/updates`, { params }),
};
