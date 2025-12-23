import axios from "./axios";
import API from "./api";

const walikelasAPI = {
  // Cek apakah user adalah wali kelas
  checkIsWaliKelas: async () => {
    try {
      const res = await API.get("/walikelas/check");
      return res.data?.isWaliKelas === true;
    } catch {
      return false;
    }
  },

  // Ambil informasi kelas yang diampu
  getKelasInfo: async () => {
    return API.get("/walikelas/kelas-info");
  },

  // Preview laporan kelas
  previewLaporan: async (params = {}) => {
    return API.get("/walikelas/preview-laporan", { params });
  },

  // Export laporan kelas
  exportLaporan: async (params = {}) => {
    return API.get("/walikelas/export-laporan", {
      params,
      responseType: "blob",
    });
  },

  // Preview poin siswa kelas
  previewPoinSiswa: async (params = {}) => {
    return API.get("/walikelas/preview-poin-siswa", { params });
  },

  // Export poin siswa kelas
  exportPoinSiswa: async (params = {}) => {
    return API.get("/walikelas/export-poin-siswa", {
      params,
      responseType: "blob",
    });
  },
};

export default walikelasAPI;
