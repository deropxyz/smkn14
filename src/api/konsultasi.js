import API from "./api";

const konsultasiAPI = {
  // Get all konsultasi with filters and pagination
  getAll: (params = {}) => {
    return API.get("/konsultasi", { params });
  },

  // Get konsultasi by ID
  getById: (id) => {
    return API.get(`/konsultasi/${id}`);
  },

  // Get konsultasi by student ID
  getBySiswa: (studentId) => {
    return API.get(`/konsultasi/siswa/${studentId}`);
  },

  // Create new konsultasi
  create: (data) => {
    return API.post("/konsultasi", data);
  },

  // Update konsultasi
  update: (id, data) => {
    return API.put(`/konsultasi/${id}`, data);
  },

  // Delete konsultasi
  delete: (id) => {
    return API.delete(`/konsultasi/${id}`);
  },
};

export default konsultasiAPI;
