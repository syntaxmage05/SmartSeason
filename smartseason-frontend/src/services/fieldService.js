import api from "./api";

export const fieldService = {
  async getFields(params = {}) {
    const response = await api.get("/fields", { params });
    return response.data;
  },

  async getField(id) {
    const response = await api.get(`/fields/${id}`);
    return response.data;
  },

  async createField(data) {
    const response = await api.post("/fields", data);
    return response.data;
  },

  async updateField(id, data) {
    const response = await api.put(`/fields/${id}`, data);
    return response.data;
  },

  async deleteField(id) {
    const response = await api.delete(`/fields/${id}`);
    return response.data;
  },

  async assignAgent(fieldId, agentId) {
    const response = await api.post(`/fields/${fieldId}/assign_agent`, {
      agent_id: agentId,
    });
    return response.data;
  },

  async removeAgent(fieldId, agentId) {
    const response = await api.delete(`/fields/${fieldId}/remove_agent`, {
      data: { agent_id: agentId },
    });
    return response.data;
  },

  async addUpdate(fieldId, data) {
    const response = await api.post(`/fields/${fieldId}/add_update`, data);
    return response.data;
  },

  async getUpdates(fieldId) {
    const response = await api.get(`/fields/${fieldId}/updates`);
    return response.data;
  },
};
