import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import API from "../../../../api/api";
import { useNavigate } from "react-router-dom";
import {
  FiHome,
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiUsers,
  FiX,
  FiEdit,
  FiTrash2,
  FiUserCheck,
} from "react-icons/fi";

const KelolaJurusan = () => {
  const navigate = useNavigate();
  const [dataJurusan, setDataJurusan] = useState([]);
  const [filteredJurusan, setFilteredJurusan] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    kodeJurusan: "",
    namaJurusan: "",
    deskripsi: "",
    kajurId: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [guruList, setGuruList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({});

  const token = localStorage.getItem("token");

  const axiosConfig = {
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchJurusan = async () => {
    try {
      setLoading(true);
      const res = await API.get("/jurusan", axiosConfig);
      console.log("Data jurusan:", res.data);
      setDataJurusan(res.data.data || []);
      setFilteredJurusan(res.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil data jurusan:", err);
      Swal.fire("Error!", "Gagal mengambil data jurusan", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableTeachers = async () => {
    try {
      const res = await API.get("/jurusan/available-teachers", axiosConfig);
      setGuruList(res.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil data guru:", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get("/jurusan/stats", axiosConfig);
      setStats(res.data.summary || {});
    } catch (err) {
      console.error("Gagal mengambil statistik:", err);
    }
  };

  useEffect(() => {
    fetchJurusan();
    fetchAvailableTeachers();
    fetchStats();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let kajurIdNum = null;
    if (form.kajurId && form.kajurId !== "") {
      const parsed = parseInt(form.kajurId);
      kajurIdNum = isNaN(parsed) ? null : parsed;
    }

    const payload = {
      kodeJurusan: form.kodeJurusan,
      namaJurusan: form.namaJurusan,
      deskripsi: form.deskripsi || null,
      kajurId: kajurIdNum,
    };

    console.log("Payload:", payload);

    try {
      if (editMode) {
        await API.put(`/jurusan/${editId}`, payload, axiosConfig);
        Swal.fire("Berhasil!", "Jurusan berhasil diperbarui.", "success");
      } else {
        await API.post("/jurusan", payload, axiosConfig);
        Swal.fire("Berhasil!", "Jurusan baru berhasil ditambahkan.", "success");
      }

      setForm({ kodeJurusan: "", namaJurusan: "", deskripsi: "", kajurId: "" });
      setFormVisible(false);
      setEditMode(false);
      setEditId(null);
      fetchJurusan();
      fetchAvailableTeachers();
      fetchStats();
    } catch (err) {
      console.error("Error:", err.response || err);
      let errorMessage = editMode
        ? "Terjadi kesalahan saat memperbarui data jurusan."
        : "Terjadi kesalahan saat menyimpan data jurusan.";
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      Swal.fire("Gagal", errorMessage, "error");
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
    const filtered = dataJurusan.filter(
      (jurusan) =>
        jurusan.kodeJurusan.toLowerCase().includes(value) ||
        jurusan.namaJurusan.toLowerCase().includes(value) ||
        (jurusan.kajur?.name || "").toLowerCase().includes(value)
    );
    setFilteredJurusan(filtered);
  };

  const handleEdit = (jurusan) => {
    setForm({
      kodeJurusan: jurusan.kodeJurusan,
      namaJurusan: jurusan.namaJurusan,
      deskripsi: jurusan.deskripsi || "",
      kajurId: jurusan.kajur?.id || "",
    });
    setEditMode(true);
    setEditId(jurusan.id);
    setFormVisible(true);
  };

  const handleDelete = async (id, namaJurusan) => {
    const result = await Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus jurusan "${namaJurusan}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await API.delete(`/jurusan/${id}`, axiosConfig);
        Swal.fire("Terhapus!", "Jurusan berhasil dihapus.", "success");
        fetchJurusan();
        fetchStats();
      } catch (err) {
        console.error("Error:", err);
        Swal.fire(
          "Gagal",
          err.response?.data?.error || "Gagal menghapus jurusan",
          "error"
        );
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus, namaJurusan) => {
    const newStatus = !currentStatus;
    const action = newStatus ? "mengaktifkan" : "menonaktifkan";

    const result = await Swal.fire({
      title: `Konfirmasi ${action.charAt(0).toUpperCase() + action.slice(1)}`,
      text: `Apakah Anda yakin ingin ${action} jurusan "${namaJurusan}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: newStatus ? "#10b981" : "#f59e0b",
      cancelButtonColor: "#6b7280",
      confirmButtonText: `Ya, ${
        action.charAt(0).toUpperCase() + action.slice(1)
      }!`,
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await API.put(`/jurusan/${id}`, { isActive: newStatus }, axiosConfig);
        Swal.fire(
          "Berhasil!",
          `Jurusan berhasil ${newStatus ? "diaktifkan" : "dinonaktifkan"}.`,
          "success"
        );
        fetchJurusan();
        fetchStats();
      } catch (err) {
        console.error("Error:", err);
        Swal.fire(
          "Gagal",
          err.response?.data?.error || `Gagal ${action} jurusan`,
          "error"
        );
      }
    }
  };

  const handleAssignKajur = async (jurusanId, namaJurusan, currentKajur) => {
    // Get available teachers including current kajur
    const allTeachers = [...guruList];
    if (currentKajur) {
      // Add current kajur to the list if not already there
      const isCurrentKajurInList = allTeachers.find(
        (t) => t.id === currentKajur.id
      );
      if (!isCurrentKajurInList) {
        allTeachers.push({
          id: currentKajur.id,
          name: currentKajur.name,
          nip: currentKajur.nip,
        });
      }
    }

    // Sort teachers by name (case-insensitive)
    allTeachers.sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    );

    const teacherOptions = allTeachers.map((guru) => ({
      value: guru.id.toString(),
      text: `${guru.name} - ${guru.nip}`,
    }));

    // Add option to remove kajur
    teacherOptions.unshift({
      value: "",
      text: "-- Hapus Kepala Jurusan --",
    });

    const { value: selectedTeacherId } = await Swal.fire({
      title: `Pilih Kepala Jurusan untuk ${namaJurusan}`,
      input: "select",
      inputOptions: teacherOptions.reduce((options, teacher) => {
        options[teacher.value] = teacher.text;
        return options;
      }, {}),
      inputValue: currentKajur?.id || "",
      showCancelButton: true,
      confirmButtonText: "Assign",
      cancelButtonText: "Batal",
      inputValidator: (value) => {
        // Allow empty value to remove kajur
        return null;
      },
    });

    if (selectedTeacherId !== undefined) {
      try {
        await API.post(
          "/jurusan/assign-kajur",
          {
            jurusanId: parseInt(jurusanId),
            teacherId: selectedTeacherId ? parseInt(selectedTeacherId) : null,
          },
          axiosConfig
        );

        const message = selectedTeacherId
          ? `Kepala jurusan berhasil ditugaskan`
          : `Kepala jurusan berhasil dihapus`;

        Swal.fire("Berhasil!", message, "success");
        fetchJurusan();
        fetchAvailableTeachers();
        fetchStats();
      } catch (err) {
        console.error("Error:", err);
        Swal.fire(
          "Gagal",
          err.response?.data?.error || "Gagal menugaskan kepala jurusan",
          "error"
        );
      }
    }
  };

  const handleCloseModal = () => {
    setFormVisible(false);
    setEditMode(false);
    setEditId(null);
    setForm({ kodeJurusan: "", namaJurusan: "", deskripsi: "", kajurId: "" });
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCloseModal();
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-4 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-4 border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
                <FiHome className="text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                  Kelola Jurusan
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Kelola data jurusan di sistem
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setForm({
                  kodeJurusan: "",
                  namaJurusan: "",
                  deskripsi: "",
                  kajurId: "",
                });
                setEditMode(false);
                setEditId(null);
                setFormVisible(true);
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all duration-200 hover:scale-105 font-medium text-sm"
            >
              <FiPlus className="text-sm" />
              Tambah Jurusan
            </button>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 mb-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Cari jurusan berdasarkan kode, nama, atau kajur..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="block w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>

              <button
                onClick={async () => {
                  await fetchJurusan();
                  setSearchTerm("");
                }}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <FiRefreshCw className="text-sm" /> Reset
              </button>
            </div>

            <div className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-sm">
              <FiHome className="w-3 h-3 mr-1.5" />
              <span className="text-xs font-semibold">
                Total: {filteredJurusan.length} jurusan
              </span>
            </div>
          </div>
        </div>

        {/* Modal Form Section */}
        {formVisible && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={handleBackdropClick}
          >
            <div className="bg-white rounded-xl shadow-2xl border border-gray-100 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-white rounded-t-xl border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg text-white">
                      {editMode ? (
                        <FiEdit className="text-lg" />
                      ) : (
                        <FiPlus className="text-lg" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {editMode ? "Edit Jurusan" : "Tambah Jurusan Baru"}
                      </h3>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {editMode
                          ? "Perbarui data jurusan yang sudah ada"
                          : "Lengkapi data jurusan untuk ditambahkan ke sistem"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                  >
                    <FiX className="text-lg text-gray-500 group-hover:text-gray-700" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Kode Jurusan <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="kodeJurusan"
                        placeholder="Contoh: RPL, TPM, DKV"
                        value={form.kodeJurusan}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nama Jurusan <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="namaJurusan"
                        placeholder="Contoh: Rekayasa Perangkat Lunak"
                        value={form.namaJurusan}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Kepala Jurusan
                      </label>
                      <select
                        name="kajurId"
                        value={form.kajurId}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      >
                        <option value="">
                          Pilih Kepala Jurusan (Opsional)
                        </option>
                        {guruList.map((guru) => (
                          <option key={guru.id} value={guru.id}>
                            {guru.name} - {guru.nip}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Deskripsi
                      </label>
                      <textarea
                        name="deskripsi"
                        placeholder="Deskripsi singkat tentang jurusan (opsional)"
                        value={form.deskripsi}
                        onChange={handleChange}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                    >
                      {editMode ? "Perbarui Jurusan" : "Tambah Jurusan"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Table Section */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-3 text-gray-500 text-sm">Memuat data jurusan...</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr
                    className="text-gray-700"
                    style={{ backgroundColor: "oklch(96.7% 0.003 264.542)" }}
                  >
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Kode
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Nama Jurusan
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Kepala Jurusan
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                      Kelas
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                      Status
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredJurusan.length > 0 ? (
                    filteredJurusan.map((jurusan, index) => (
                      <tr
                        key={jurusan.id}
                        className={`${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        } hover:bg-blue-50 transition-colors duration-200`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs font-semibold text-gray-900">
                            {jurusan.kodeJurusan}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs font-medium text-gray-900">
                            {jurusan.namaJurusan}
                          </div>
                          {jurusan.deskripsi && (
                            <div className="text-xs text-gray-500 mt-1">
                              {jurusan.deskripsi.length > 50
                                ? `${jurusan.deskripsi.substring(0, 50)}...`
                                : jurusan.deskripsi}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            onClick={() =>
                              handleAssignKajur(
                                jurusan.id,
                                jurusan.namaJurusan,
                                jurusan.kajur
                              )
                            }
                            className="text-left hover:bg-blue-50 p-2 rounded-lg transition-colors w-full"
                          >
                            <div className="text-xs text-gray-700">
                              {jurusan.kajur ? (
                                <div>
                                  <div className="font-medium text-blue-600">
                                    {jurusan.kajur.name}
                                  </div>
                                  <div className="text-gray-500">
                                    {jurusan.kajur.nip}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-400 italic text-xs hover:text-blue-500">
                                  Klik untuk menentukan kajur
                                </span>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <span className="inline-flex items-center gap-1.5 text-blue-600 font-medium text-xs bg-blue-50 px-2.5 py-1.5 rounded-md">
                            <FiUsers className="w-3 h-3" />
                            {jurusan.totalKelas || 0}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <button
                            onClick={() =>
                              handleToggleStatus(
                                jurusan.id,
                                jurusan.isActive,
                                jurusan.namaJurusan
                              )
                            }
                            className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                              jurusan.isActive
                                ? "bg-green-100 text-green-800 hover:bg-green-200"
                                : "bg-red-100 text-red-800 hover:bg-red-200"
                            }`}
                          >
                            {jurusan.isActive ? "Aktif" : "Nonaktif"}
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            <button
                              onClick={() =>
                                handleAssignKajur(
                                  jurusan.id,
                                  jurusan.namaJurusan,
                                  jurusan.kajur
                                )
                              }
                              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1 shadow-sm"
                              title="Assign Kajur"
                            >
                              <FiUserCheck className="w-3 h-3" />
                              Kajur
                            </button>
                            <button
                              onClick={() => handleEdit(jurusan)}
                              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1 shadow-sm"
                              title="Edit"
                            >
                              <FiEdit className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                handleDelete(jurusan.id, jurusan.namaJurusan)
                              }
                              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1 shadow-sm"
                              title="Hapus"
                            >
                              <FiTrash2 className="w-3 h-3" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-4 py-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <svg
                            className="w-12 h-12 mb-3 text-gray-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          <p className="text-sm font-medium mb-1">
                            Tidak ada data jurusan
                          </p>
                          <p className="text-xs text-gray-400">
                            Jurusan yang Anda cari tidak ditemukan atau belum
                            ada data
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KelolaJurusan;
