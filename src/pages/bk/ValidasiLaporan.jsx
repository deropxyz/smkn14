import React, { useEffect, useState } from "react";
import { getAllReports, validateReport } from "../../api/reports";
import {
  FiCheck,
  FiX,
  FiClock,
  FiAlertTriangle,
  FiAward,
} from "react-icons/fi";
import academicYearAPI from "../../api/academicYear";

const ValidasiLaporan = () => {
  const [reports, setReports] = useState([]);
  const [allReports, setAllReports] = useState([]); // For stats calculation
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [tahunAjaranId, setTahunAjaranId] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null); // "approve" or "reject"
  const [selectedReport, setSelectedReport] = useState(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchActiveYear();
  }, []);

  useEffect(() => {
    if (tahunAjaranId) {
      fetchReports();
    }
  }, [statusFilter, tahunAjaranId]);

  useEffect(() => {
    // Filter by search term
    if (searchTerm) {
      const filtered = reports.filter(
        (r) =>
          r.siswa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.nisn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.namaItem?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredReports(filtered);
    } else {
      setFilteredReports(reports);
    }
  }, [searchTerm, reports]);

  const fetchActiveYear = async () => {
    try {
      const res = await academicYearAPI.getCurrent();
      setTahunAjaranId(res.data?.data?.id || "");
    } catch (err) {
      console.error("Error fetching active year:", err);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch filtered reports for display
      const paramsFiltered = {
        status: statusFilter,
        tahunAjaranId,
        limit: 100,
      };
      const resFiltered = await getAllReports(paramsFiltered);
      setReports(resFiltered.data || []);
      setFilteredReports(resFiltered.data || []);

      // Fetch all reports for stats (without status filter)
      const paramsAll = {
        tahunAjaranId,
        limit: 1000, // Get all reports for accurate stats
      };
      const resAll = await getAllReports(paramsAll);
      setAllReports(resAll.data || []);
    } catch (err) {
      setError("Gagal memuat laporan");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (report, action) => {
    setSelectedReport(report);
    setModalAction(action);
    setRejectionNote("");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedReport(null);
    setModalAction(null);
    setRejectionNote("");
  };

  const handleValidate = async () => {
    if (!selectedReport || !modalAction) return;

    if (modalAction === "reject" && !rejectionNote.trim()) {
      alert("Catatan penolakan wajib diisi");
      return;
    }

    setProcessing(true);
    try {
      await validateReport(
        selectedReport.id,
        modalAction,
        modalAction === "reject" ? rejectionNote : null
      );

      alert(
        modalAction === "approve"
          ? "Laporan berhasil disetujui"
          : "Laporan berhasil ditolak"
      );

      handleCloseModal();
      fetchReports(); // Refresh list
    } catch (err) {
      alert(
        "Gagal memvalidasi laporan: " +
          (err.response?.data?.error || err.message)
      );
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">
            <FiClock /> Pending
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
            <FiCheck /> Disetujui
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
            <FiX /> Ditolak
          </span>
        );
      default:
        return status;
    }
  };

  const getTipeBadge = (tipe) => {
    if (tipe === "pelanggaran") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
          <FiAlertTriangle /> Pelanggaran
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
          <FiAward /> Prestasi
        </span>
      );
    }
  };

  const pendingCount = allReports.filter((r) => r.status === "pending").length;
  const approvedCount = allReports.filter(
    (r) => r.status === "approved"
  ).length;
  const rejectedCount = allReports.filter(
    (r) => r.status === "rejected"
  ).length;

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Validasi Laporan
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                Kelola dan validasi laporan dari guru
              </p>
            </div>
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm font-medium transition"
            >
              ← Kembali
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold">
                  Menunggu Validasi
                </p>
                <p className="text-2xl font-bold text-yellow-700">
                  {pendingCount}
                </p>
              </div>
              <FiClock className="text-3xl text-yellow-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold">Disetujui</p>
                <p className="text-2xl font-bold text-green-700">
                  {approvedCount}
                </p>
              </div>
              <FiCheck className="text-3xl text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-semibold">Ditolak</p>
                <p className="text-2xl font-bold text-red-700">
                  {rejectedCount}
                </p>
              </div>
              <FiX className="text-3xl text-red-500" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="approved">Disetujui</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama siswa, NISN, atau item..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-12 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Memuat data...</p>
              </div>
            ) : error ? (
              <div className="py-12 text-center text-red-600">{error}</div>
            ) : filteredReports.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                Tidak ada laporan {statusFilter}
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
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
                      Pelapor
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    {statusFilter === "pending" && (
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {new Date(report.tanggal).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-900">
                          {report.siswa}
                        </div>
                        <div className="text-gray-500">{report.nisn}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {report.kelas}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        {getTipeBadge(report.tipe)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {report.namaItem}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium">
                        <span
                          className={
                            report.tipe === "pelanggaran"
                              ? "text-red-600"
                              : "text-green-600"
                          }
                        >
                          {report.tipe === "pelanggaran" ? "-" : "+"}
                          {report.point}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {report.reporter}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center text-sm">
                        {getStatusBadge(report.status)}
                      </td>
                      {statusFilter === "pending" && (
                        <td className="px-4 py-3 whitespace-nowrap text-center text-sm">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenModal(report, "approve")}
                              className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium transition"
                              title="Setujui"
                            >
                              <FiCheck className="inline" /> Terima
                            </button>
                            <button
                              onClick={() => handleOpenModal(report, "reject")}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-medium transition"
                              title="Tolak"
                            >
                              <FiX className="inline" /> Tolak
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Modal Konfirmasi */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 m-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {modalAction === "approve"
                  ? "Setujui Laporan"
                  : "Tolak Laporan"}
              </h2>

              {selectedReport && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-semibold">Siswa:</span>{" "}
                      {selectedReport.siswa}
                    </div>
                    <div>
                      <span className="font-semibold">NISN:</span>{" "}
                      {selectedReport.nisn}
                    </div>
                    <div>
                      <span className="font-semibold">Item:</span>{" "}
                      {selectedReport.namaItem}
                    </div>
                    <div>
                      <span className="font-semibold">Poin:</span>{" "}
                      <span
                        className={
                          selectedReport.tipe === "pelanggaran"
                            ? "text-red-600 font-bold"
                            : "text-green-600 font-bold"
                        }
                      >
                        {selectedReport.tipe === "pelanggaran" ? "-" : "+"}
                        {selectedReport.point}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {modalAction === "approve" ? (
                <p className="text-gray-700 mb-6">
                  Apakah Anda yakin ingin menyetujui laporan ini? Poin akan
                  ditambahkan ke siswa.
                </p>
              ) : (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alasan Penolakan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={rejectionNote}
                    onChange={(e) => setRejectionNote(e.target.value)}
                    placeholder="Jelaskan alasan penolakan..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    rows="4"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 justify-end">
                <button
                  onClick={handleCloseModal}
                  disabled={processing}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleValidate}
                  disabled={processing}
                  className={`px-4 py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                    modalAction === "approve"
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  {processing ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Memproses...
                    </>
                  ) : modalAction === "approve" ? (
                    "Ya, Setujui"
                  ) : (
                    "Ya, Tolak"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ValidasiLaporan;
