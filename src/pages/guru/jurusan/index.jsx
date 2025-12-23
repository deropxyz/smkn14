import { useState, useEffect } from "react";
import {
  FiFilter,
  FiSearch,
  FiDownload,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiAlertTriangle,
  FiAward,
  FiFileText,
  FiUsers,
  FiCalendar,
  FiTrendingUp,
  FiBarChart2,
  FiUser,
  FiMapPin,
  FiBookOpen,
} from "react-icons/fi";
import Swal from "sweetalert2";
import jurusanAPI from "../../../api/jurusan";
import AcademicYearSelector from "../../../components/AcademicYearSelector";

const JurusanReports = () => {
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [jurusanList, setJurusanList] = useState([]);
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState({
    page: 1,
    limit: 15,
    tipe: "all",
    bulan: "",
    search: "",
  });

  const [searchTimeout, setSearchTimeout] = useState(null);

  useEffect(() => {
    fetchJurusanList();
  }, []);

  useEffect(() => {
    if (selectedJurusan) {
      fetchReports();
      fetchSummary();
    } else {
      setReports([]);
      setSummary(null);
      setPagination({});
    }
  }, [selectedJurusan, filters, selectedAcademicYear]);

  // Debounced search
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    setSearchTimeout(
      setTimeout(() => {
        if (selectedJurusan) {
          setFilters((prev) => ({ ...prev, page: 1 }));
        }
      }, 500)
    );

    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [filters.search]);

  const fetchJurusanList = async () => {
    try {
      const response = await jurusanAPI.getAllJurusan();
      setJurusanList(response.data || []);

      // Tampilkan message jika ada (misal: guru belum ditugaskan)
      if (response.message && response.data.length === 0) {
        Swal.fire({
          icon: "info",
          title: "Informasi",
          text: response.message,
          timer: 3000,
          showConfirmButton: false,
        });
        return;
      }

      // Auto-select jika guru hanya memiliki akses ke satu jurusan
      if (response.autoSelect) {
        setSelectedJurusan(response.autoSelect.toString());
      }
      // Auto-select jika hanya ada satu jurusan (fallback)
      else if (response.data.length === 1) {
        setSelectedJurusan(response.data[0].id.toString());
      }
    } catch (error) {
      console.error("Error fetching jurusan list:", error);
      const errorMessage =
        error.response?.data?.error || "Gagal mengambil daftar jurusan";

      if (error.response?.status === 403) {
        Swal.fire({
          icon: "warning",
          title: "Akses Ditolak",
          text: errorMessage,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: errorMessage,
        });
      }
    }
  };

  const fetchReports = async () => {
    if (!selectedJurusan) return;

    try {
      setLoading(true);
      const params = {
        ...filters,
        tahunAjaranId: selectedAcademicYear || undefined,
      };

      // Remove empty/undefined params
      Object.keys(params).forEach((key) => {
        if (params[key] === "" || params[key] == null) {
          delete params[key];
        }
      });

      const response = await jurusanAPI.getStudentReportsByJurusan(
        selectedJurusan,
        params
      );
      setReports(response.data.reports || []);
      setPagination(response.data.pagination || {});
    } catch (error) {
      console.error("Error fetching reports:", error);
      const errorMessage =
        error.response?.data?.error || "Gagal mengambil data laporan";

      if (error.response?.status === 403) {
        Swal.fire({
          icon: "warning",
          title: "Akses Ditolak",
          text: errorMessage,
        });
        // Reset selected jurusan jika akses ditolak
        setSelectedJurusan("");
        setReports([]);
        setPagination({});
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: errorMessage,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!selectedJurusan) return;

    try {
      setSummaryLoading(true);
      const params = {
        tahunAjaranId: selectedAcademicYear || undefined,
        bulan: filters.bulan || undefined,
      };

      // Remove empty/undefined params
      Object.keys(params).forEach((key) => {
        if (params[key] === "" || params[key] == null) {
          delete params[key];
        }
      });

      const response = await jurusanAPI.getReportsSummaryByJurusan(
        selectedJurusan,
        params
      );
      setSummary(response.data.summary || null);
    } catch (error) {
      console.error("Error fetching summary:", error);
      setSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleExport = async () => {
    if (!selectedJurusan) {
      Swal.fire({
        icon: "warning",
        title: "Peringatan",
        text: "Pilih jurusan terlebih dahulu",
      });
      return;
    }

    try {
      setExporting(true);
      const params = {
        tipe: filters.tipe,
        bulan: filters.bulan || undefined,
        tahunAjaranId: selectedAcademicYear || undefined,
      };

      // Remove empty/undefined params
      Object.keys(params).forEach((key) => {
        if (
          params[key] === "" ||
          params[key] == null ||
          params[key] === "all"
        ) {
          delete params[key];
        }
      });

      await jurusanAPI.exportReportsByJurusan(selectedJurusan, params);

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Data berhasil diexport",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error exporting:", error);
      const errorMessage = error.response?.data?.error || "Gagal export data";
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: errorMessage,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to first page when filtering
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const getTipeColor = (tipe) => {
    if (tipe === "pelanggaran") return "text-red-600 bg-red-100";
    if (tipe === "prestasi") return "text-green-600 bg-green-100";
    return "text-gray-600 bg-gray-100";
  };

  const getTipeIcon = (tipe) => {
    if (tipe === "pelanggaran") return <FiAlertTriangle />;
    if (tipe === "prestasi") return <FiAward />;
    return <FiFileText />;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getSelectedJurusanInfo = () => {
    if (!selectedJurusan) return null;
    return jurusanList.find((j) => j.id === parseInt(selectedJurusan));
  };

  const jurusanInfo = getSelectedJurusanInfo();

  return (
    <div>
      {/* Header Section */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
              <FiBookOpen className="text-lg" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                Laporan Siswa per Jurusan
              </h1>
              <p className="text-slate-600 mt-0.5 text-xs">
                Lihat dan kelola laporan siswa berdasarkan jurusan
              </p>
            </div>
          </div>
          <button
            onClick={handleExport}
            disabled={!selectedJurusan || exporting}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-sm transition-all"
          >
            <FiDownload />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>
        </div>
      </div>

      {/* Jurusan Selection */}
      {jurusanList.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <div className="text-center py-8">
            <FiUsers className="mx-auto text-4xl mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              Tidak Ada Akses Jurusan
            </h3>
            <p className="text-gray-500">
              Anda belum ditugaskan sebagai kajur atau wali kelas di jurusan
              manapun. Silakan hubungi administrator untuk mendapatkan tugas.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-[#003366] mb-4">
            {jurusanList.length === 1 ? "Jurusan Anda" : "Pilih Jurusan"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jurusan
              </label>
              {jurusanList.length === 1 ? (
                <div className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 flex items-center gap-2">
                  <FiMapPin className="text-blue-500" />
                  <span className="font-medium">
                    {jurusanList[0].kodeJurusan} - {jurusanList[0].namaJurusan}
                  </span>
                </div>
              ) : (
                <select
                  value={selectedJurusan}
                  onChange={(e) => setSelectedJurusan(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent"
                >
                  <option value="">Pilih Jurusan</option>
                  {jurusanList.map((jurusan) => (
                    <option key={jurusan.id} value={jurusan.id}>
                      {jurusan.kodeJurusan} - {jurusan.namaJurusan}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {jurusanInfo && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">
                  Informasi Jurusan
                </h4>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Kode:</span>{" "}
                    {jurusanInfo.kodeJurusan}
                  </p>
                  <p>
                    <span className="font-medium">Nama:</span>{" "}
                    {jurusanInfo.namaJurusan}
                  </p>
                  <p>
                    <span className="font-medium">Kajur:</span>{" "}
                    {jurusanInfo.kajur}
                  </p>
                  <p>
                    <span className="font-medium">Total Kelas:</span>{" "}
                    {jurusanInfo.totalKelas}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedJurusan && (
        <>
          {/* Summary Cards */}
          {summaryLoading ? (
            <div className="bg-white rounded-xl shadow p-6 mb-6">
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#003366] mx-auto"></div>
                <p className="mt-2 text-gray-500 text-sm">
                  Memuat ringkasan...
                </p>
              </div>
            </div>
          ) : (
            summary && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Laporan</p>
                      <p className="text-2xl font-bold text-[#003366]">
                        {summary.totalReports || 0}
                      </p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <FiFileText className="text-blue-600" size={24} />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pelanggaran</p>
                      <p className="text-2xl font-bold text-red-600">
                        {summary.pelanggaranCount || 0}
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 rounded-lg">
                      <FiAlertTriangle className="text-red-600" size={24} />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Prestasi</p>
                      <p className="text-2xl font-bold text-green-600">
                        {summary.prestasiCount || 0}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-lg">
                      <FiAward className="text-green-600" size={24} />
                    </div>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Filters */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-semibold text-[#003366] mb-4 flex items-center gap-2">
              <FiFilter /> Filter Laporan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tahun Ajaran
                </label>
                <AcademicYearSelector
                  value={selectedAcademicYear}
                  onChange={setSelectedAcademicYear}
                  placeholder="Pilih Tahun Ajaran"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipe
                </label>
                <select
                  value={filters.tipe}
                  onChange={(e) => handleFilterChange("tipe", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent"
                >
                  <option value="all">Semua</option>
                  <option value="pelanggaran">Pelanggaran</option>
                  <option value="prestasi">Prestasi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bulan
                </label>
                <input
                  type="month"
                  value={filters.bulan}
                  onChange={(e) => handleFilterChange("bulan", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cari Siswa
                </label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) =>
                      handleFilterChange("search", e.target.value)
                    }
                    placeholder="Nama atau NISN siswa..."
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    fetchReports();
                    fetchSummary();
                  }}
                  className="w-full bg-[#003366] text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-[#002244] transition-colors"
                >
                  <FiRefreshCw /> Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-white rounded-xl shadow">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-[#003366] mb-4">
                Daftar Laporan Siswa
              </h3>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#003366] mx-auto"></div>
                  <p className="mt-2 text-gray-500">Memuat laporan...</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full table-auto">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Siswa
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Kelas
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipe
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Item
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Poin
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tanggal
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Pelapor
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {reports.map((report) => (
                          <tr key={report.id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <FiUser className="text-gray-400" />
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {report.nama}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {report.nisn}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <FiMapPin className="text-gray-400" />
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {report.kelas}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Angkatan {report.angkatan}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTipeColor(
                                  report.tipe
                                )}`}
                              >
                                {getTipeIcon(report.tipe)}
                                {report.tipe === "pelanggaran"
                                  ? "Pelanggaran"
                                  : "Prestasi"}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div>
                                <p className="font-medium text-gray-900">
                                  {report.item}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {report.kategori}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className={`inline-flex px-2 py-1 rounded-full text-xs font-bold ${
                                  report.tipe === "pelanggaran"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {report.point > 0
                                  ? `+${report.point}`
                                  : report.point}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <FiCalendar className="text-gray-400" />
                                <span className="text-sm text-gray-900">
                                  {formatDate(report.tanggal)}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {report.reporter}
                                </p>
                                <p className="text-xs text-gray-500 capitalize">
                                  {report.reporterRole}
                                </p>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {reports.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <FiFileText className="mx-auto text-4xl mb-2 text-gray-300" />
                      <p>Tidak ada laporan ditemukan</p>
                    </div>
                  )}

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6 pt-4 border-t">
                      <div className="text-sm text-gray-700">
                        Menampilkan{" "}
                        {(pagination.page - 1) * pagination.limit + 1} sampai{" "}
                        {Math.min(
                          pagination.page * pagination.limit,
                          pagination.total
                        )}{" "}
                        dari {pagination.total} hasil
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handlePageChange(pagination.page - 1)}
                          disabled={pagination.page === 1}
                          className="px-3 py-1 border rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          <FiChevronLeft />
                        </button>
                        <span className="px-3 py-1 text-sm">
                          {pagination.page} / {pagination.totalPages}
                        </span>
                        <button
                          onClick={() => handlePageChange(pagination.page + 1)}
                          disabled={pagination.page === pagination.totalPages}
                          className="px-3 py-1 border rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                          <FiChevronRight />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default JurusanReports;
