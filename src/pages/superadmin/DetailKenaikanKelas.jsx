import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/api";
import Swal from "sweetalert2";
import {
  FiArrowLeft,
  FiUsers,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiArrowUp,
  FiAward,
  FiRotateCw,
} from "react-icons/fi";

const DetailKenaikanKelas = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("all"); // all, promoted, graduated, repeat, no_target_class

  const token = localStorage.getItem("token");
  const axiosConfig = {
    headers: { Authorization: `Bearer ${token}` },
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/kenaikan-kelas/${id}`, axiosConfig);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching detail:", error);
      Swal.fire("Error!", "Gagal mengambil detail kenaikan kelas", "error");
      navigate("/superadmin/kenaikan-kelas");
    } finally {
      setLoading(false);
    }
  };

  const getFilteredDetails = () => {
    if (!data?.details) return [];
    if (filter === "all") return data.details;
    return data.details.filter((detail) => detail.type === filter);
  };

  const getTypeLabel = (type) => {
    const labels = {
      promoted: "Naik Kelas",
      graduated: "Lulus",
      repeat: "Tinggal Kelas",
      no_target_class: "Tidak Ada Kelas Tujuan",
    };
    return labels[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      promoted: "bg-green-100 text-green-700 border-green-300",
      graduated: "bg-blue-100 text-blue-700 border-blue-300",
      repeat: "bg-red-100 text-red-700 border-red-300",
      no_target_class: "bg-yellow-100 text-yellow-700 border-yellow-300",
    };
    return colors[type] || "bg-gray-100 text-gray-700 border-gray-300";
  };

  const getTypeIcon = (type) => {
    const icons = {
      promoted: <FiArrowUp className="w-3 h-3" />,
      graduated: <FiAward className="w-3 h-3" />,
      repeat: <FiRotateCw className="w-3 h-3" />,
      no_target_class: <FiXCircle className="w-3 h-3" />,
    };
    return icons[type] || null;
  };

  const filteredDetails = getFilteredDetails();

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-4 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-5">
          {/* Header Section */}
          <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
            <button
              onClick={() => navigate("/superadmin/kenaikan-kelas")}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-3 transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Kembali ke Riwayat</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
                <FiUsers className="text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                  Detail Kenaikan Kelas
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Detail daftar siswa per status kenaikan kelas
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl shadow-lg p-8 flex justify-center items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600"></div>
            </div>
          ) : data ? (
            <>
              {/* Summary Section */}
              <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-1.5 rounded-lg">
                    <FiCalendar className="text-white text-xs" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {data.tahunAjaran}
                  </h4>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full ml-auto">
                    {new Date(data.tanggalProses).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                {data.deskripsi && (
                  <p className="text-xs text-gray-600 mb-3 bg-gray-50 p-2 rounded-md border">
                    {data.deskripsi}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3 text-center">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <FiUsers className="text-white text-sm" />
                    </div>
                    <p className="text-lg font-bold text-blue-600 mb-0.5">
                      {data.totalSiswa}
                    </p>
                    <p className="text-xs text-gray-600 font-medium">
                      Total Siswa
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center">
                    <div className="bg-gradient-to-r from-green-500 to-green-600 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <FiCheckCircle className="text-white text-sm" />
                    </div>
                    <p className="text-lg font-bold text-green-600 mb-0.5">
                      {data.sukses}
                    </p>
                    <p className="text-xs text-gray-600 font-medium">
                      Naik/Lulus
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3 text-center">
                    <div className="bg-gradient-to-r from-red-500 to-red-600 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5">
                      <FiXCircle className="text-white text-sm" />
                    </div>
                    <p className="text-lg font-bold text-red-600 mb-0.5">
                      {data.gagal}
                    </p>
                    <p className="text-xs text-gray-600 font-medium">
                      Tinggal Kelas
                    </p>
                  </div>
                </div>
              </div>

              {/* Filter Section */}
              <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Filter Status
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilter("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filter === "all"
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Semua ({data.details?.length || 0})
                  </button>
                  <button
                    onClick={() => setFilter("promoted")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filter === "promoted"
                        ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md"
                        : "bg-green-50 text-green-700 hover:bg-green-100"
                    }`}
                  >
                    Naik Kelas (
                    {data.details?.filter((d) => d.type === "promoted")
                      .length || 0}
                    )
                  </button>
                  <button
                    onClick={() => setFilter("graduated")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filter === "graduated"
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md"
                        : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                    }`}
                  >
                    Lulus (
                    {data.details?.filter((d) => d.type === "graduated")
                      .length || 0}
                    )
                  </button>
                  <button
                    onClick={() => setFilter("repeat")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filter === "repeat"
                        ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md"
                        : "bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                  >
                    Tinggal Kelas (
                    {data.details?.filter((d) => d.type === "repeat").length ||
                      0}
                    )
                  </button>
                  {data.details?.some((d) => d.type === "no_target_class") && (
                    <button
                      onClick={() => setFilter("no_target_class")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        filter === "no_target_class"
                          ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-md"
                          : "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                      }`}
                    >
                      Tidak Ada Kelas Tujuan (
                      {data.details?.filter((d) => d.type === "no_target_class")
                        .length || 0}
                      )
                    </button>
                  )}
                </div>
              </div>

              {/* Student List */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          No
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          NISN
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Nama Siswa
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Kelas Asal
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Kelas Tujuan
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Total Score
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredDetails.length > 0 ? (
                        filteredDetails.map((detail, index) => (
                          <tr
                            key={detail.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 text-xs text-gray-700">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-700 font-mono">
                              {detail.nisn}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium text-gray-900">
                              {detail.studentName}
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-700">
                              {detail.fromClass}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium text-gray-900">
                              {detail.toClass}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <span
                                className={`font-semibold ${
                                  detail.totalScore >= 0
                                    ? "text-green-600"
                                    : detail.totalScore >= -300
                                    ? "text-yellow-600"
                                    : "text-red-600"
                                }`}
                              >
                                {detail.totalScore}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(
                                  detail.type
                                )}`}
                              >
                                {getTypeIcon(detail.type)}
                                {getTypeLabel(detail.type)}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : data && data.details && data.details.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="px-4 py-12 text-center">
                            <div className="flex flex-col items-center gap-3">
                              <div className="p-3 bg-yellow-100 rounded-full">
                                <FiCalendar className="w-6 h-6 text-yellow-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900 mb-1">
                                  Data Detail Tidak Tersedia
                                </p>
                                <p className="text-xs text-gray-600 max-w-md">
                                  Record kenaikan kelas ini dibuat sebelum fitur
                                  detail ditambahkan. Silakan lakukan proses
                                  kenaikan kelas baru untuk melihat detail
                                  siswa.
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        <tr>
                          <td
                            colSpan="7"
                            className="px-4 py-8 text-center text-sm text-gray-500"
                          >
                            Tidak ada data siswa dengan filter ini
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default DetailKenaikanKelas;
