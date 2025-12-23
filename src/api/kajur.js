import API from "./api";

const kajurAPI = {
  // Cek apakah user adalah kajur
  checkIsKajur: async () => {
    try {
      const res = await API.get("/kajur/check");
      return res.data?.isKajur === true;
    } catch {
      return false;
    }
  },

  // Ambil informasi jurusan yang diampu
  getJurusanInfo: async () => {
    return API.get("/kajur/jurusan-info");
  },

  // Preview laporan jurusan
  previewLaporan: async (params = {}) => {
    return API.get("/kajur/preview-laporan", { params });
  },

  // Export laporan jurusan
  exportLaporan: async (params = {}) => {
    return API.get("/kajur/export-laporan", {
      params,
      responseType: "blob",
    });
  },

  // Preview poin siswa jurusan
  previewPoinSiswa: async (params = {}) => {
    return API.get("/kajur/preview-poin-siswa", { params });
  },

  // Export poin siswa jurusan
  exportPoinSiswa: async (params = {}) => {
    return API.get("/kajur/export-poin-siswa", {
      params,
      responseType: "blob",
    });
  },

  // Get classes by jurusan
  getClasses: async (params = {}) => {
    return API.get("/kajur/classes", { params });
  },
};

export default kajurAPI;
