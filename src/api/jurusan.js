import API from "./api";

const jurusanAPI = {
  // Get list of all jurusan (untuk dropdown/filter)
  getAllJurusan: async () => {
    const response = await API.get("/jurusan/list");
    return response.data;
  },

  // Get student reports by jurusan with pagination and filters
  getStudentReportsByJurusan: async (jurusanId, params = {}) => {
    const queryParams = new URLSearchParams();

    // Add pagination params
    if (params.page) queryParams.append("page", params.page);
    if (params.limit) queryParams.append("limit", params.limit);

    // Add filter params
    if (params.tipe && params.tipe !== "all")
      queryParams.append("tipe", params.tipe);
    if (params.bulan) queryParams.append("bulan", params.bulan);
    if (params.tahunAjaranId)
      queryParams.append("tahunAjaranId", params.tahunAjaranId);
    if (params.search) queryParams.append("search", params.search);

    const url = `/jurusan/${jurusanId}/reports${
      queryParams.toString() ? `?${queryParams.toString()}` : ""
    }`;
    const response = await API.get(url);
    return response.data;
  },

  // Get reports summary by jurusan
  getReportsSummaryByJurusan: async (jurusanId, params = {}) => {
    const queryParams = new URLSearchParams();

    if (params.tahunAjaranId)
      queryParams.append("tahunAjaranId", params.tahunAjaranId);
    if (params.bulan) queryParams.append("bulan", params.bulan);

    const url = `/jurusan/${jurusanId}/reports/summary${
      queryParams.toString() ? `?${queryParams.toString()}` : ""
    }`;
    const response = await API.get(url);
    return response.data;
  },

  // Export reports by jurusan to Excel
  exportReportsByJurusan: async (jurusanId, params = {}) => {
    const queryParams = new URLSearchParams();

    if (params.tipe && params.tipe !== "all")
      queryParams.append("tipe", params.tipe);
    if (params.bulan) queryParams.append("bulan", params.bulan);
    if (params.tahunAjaranId)
      queryParams.append("tahunAjaranId", params.tahunAjaranId);

    const url = `/jurusan/${jurusanId}/reports/export${
      queryParams.toString() ? `?${queryParams.toString()}` : ""
    }`;

    const response = await API.get(url, {
      responseType: "blob", // Important for file download
    });

    // Create blob link to download
    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;

    // Get filename from response headers or create default
    const contentDisposition = response.headers["content-disposition"];
    let filename = "laporan_jurusan_export.xlsx";
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }

    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);

    return { success: true, message: "File berhasil didownload" };
  },
};

export default jurusanAPI;
