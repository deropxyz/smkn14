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
  FiTrash2,
} from "react-icons/fi";

const KelolaKelas = () => {
  const navigate = useNavigate();
  const [dataKelas, setDataKelas] = useState([]);
  const [filteredKelas, setFilteredKelas] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingClassroomId, setEditingClassroomId] = useState(null);
  const [form, setForm] = useState({
    kodeKelas: "",
    namaKelas: "",
    tingkat: "",
    rombel: "",
    jurusanId: "",
    waliKelasId: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [guruList, setGuruList] = useState([]);
  const [jurusanList, setJurusanList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isWaliKelasDropdownOpen, setIsWaliKelasDropdownOpen] = useState(false);
  const [waliKelasSearch, setWaliKelasSearch] = useState("");

  const token = localStorage.getItem("token");

  const axiosConfig = {
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchKelas = async () => {
    try {
      setLoading(true);
      const res = await API.get(
        "/superadmin/masterdata/classrooms",
        axiosConfig
      );
      console.log("Data kelas:", res.data);
      setDataKelas(res.data.data || []); // Mengambil array data dari response
      setFilteredKelas(res.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil data kelas:", err);
      Swal.fire("Error!", "Gagal mengambil data kelas", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchGuru = async (excludeClassroomId = null) => {
    try {
      let url = "/superadmin/masterdata/teachers/available";
      if (excludeClassroomId) {
        url += `?excludeClassroomId=${excludeClassroomId}`;
      }

      const res = await API.get(url, axiosConfig);
      setGuruList(res.data.data || []); // Mengambil array data dari response
    } catch (err) {
      console.error("Gagal mengambil data guru:", err);
    }
  };

  const fetchJurusan = async () => {
    try {
      const res = await API.get("/superadmin/masterdata/jurusan", axiosConfig);
      setJurusanList(res.data.data || []); // Mengambil array data dari response
    } catch (err) {
      console.error("Gagal mengambil data jurusan:", err);
    }
  };

  useEffect(() => {
    fetchKelas();
    fetchJurusan();
  }, []);

  useEffect(() => {
    // Fetch guru whenever form is opened or edit mode changes
    if (formVisible) {
      fetchGuru(editingClassroomId);
    }
  }, [formVisible, editingClassroomId]);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (
        isWaliKelasDropdownOpen &&
        !event.target.closest(".wali-kelas-dropdown")
      ) {
        setIsWaliKelasDropdownOpen(false);
        setWaliKelasSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isWaliKelasDropdownOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let waliKelasIdNum = null;
    if (form.waliKelasId && form.waliKelasId !== "") {
      const parsed = parseInt(form.waliKelasId);
      waliKelasIdNum = isNaN(parsed) ? null : parsed;
    }

    let jurusanIdNum = null;
    if (form.jurusanId && form.jurusanId !== "") {
      const parsed = parseInt(form.jurusanId);
      jurusanIdNum = isNaN(parsed) ? null : parsed;
    }

    const payload = {
      kodeKelas: form.kodeKelas,
      namaKelas: form.namaKelas,
      tingkat: form.tingkat,
      rombel: form.rombel,
      jurusanId: jurusanIdNum,
      waliKelasId: waliKelasIdNum,
    };

    console.log("Payload:", payload);

    try {
      if (isEditMode) {
        await API.put(
          `/superadmin/masterdata/classrooms/${editingClassroomId}`,
          payload,
          axiosConfig
        );
        Swal.fire("Berhasil!", "Data kelas berhasil diperbarui.", "success");
      } else {
        await API.post(
          "/superadmin/masterdata/classrooms",
          payload,
          axiosConfig
        );
        Swal.fire("Berhasil!", "Kelas baru berhasil ditambahkan.", "success");
      }

      resetForm();
      setFormVisible(false);
      fetchKelas();
    } catch (err) {
      console.error("Error:", err.response || err);
      let errorMessage = isEditMode
        ? "Terjadi kesalahan saat memperbarui data kelas."
        : "Terjadi kesalahan saat menyimpan data kelas.";
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      Swal.fire("Gagal", errorMessage, "error");
    }
  };

  const resetForm = () => {
    setForm({
      kodeKelas: "",
      namaKelas: "",
      tingkat: "",
      rombel: "",
      jurusanId: "",
      waliKelasId: "",
    });
    setIsEditMode(false);
    setEditingClassroomId(null);
    setIsWaliKelasDropdownOpen(false);
    setWaliKelasSearch("");
  };

  const handleEdit = (kelas) => {
    setForm({
      kodeKelas: kelas.kodeKelas,
      namaKelas: kelas.namaKelas,
      tingkat: kelas.tingkat || "",
      rombel: kelas.rombel || "",
      jurusanId: (kelas.jurusanId || kelas.jurusan?.id)?.toString() || "",
      waliKelasId: (kelas.waliKelasId || kelas.waliKelas?.id)?.toString() || "",
    });
    setIsEditMode(true);
    setEditingClassroomId(kelas.id);
    setFormVisible(true);
  };

  const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);
    const filtered = dataKelas.filter(
      (kelas) =>
        kelas.namaKelas.toLowerCase().includes(value) ||
        kelas.kodeKelas.toLowerCase().includes(value) ||
        (kelas.waliKelas || "").toLowerCase().includes(value) ||
        (kelas.jurusan?.namaJurusan || "").toLowerCase().includes(value) ||
        (kelas.jurusan?.kodeJurusan || "").toLowerCase().includes(value)
    );
    setFilteredKelas(filtered);
  };

  const handleDelete = async (id, namaKelas) => {
    const result = await Swal.fire({
      title: "Konfirmasi Hapus",
      text: `Apakah Anda yakin ingin menghapus kelas "${namaKelas}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await API.delete(
          `/superadmin/masterdata/classrooms/${id}`,
          axiosConfig
        );
        Swal.fire("Terhapus!", "Kelas berhasil dihapus.", "success");
        fetchKelas();
      } catch (err) {
        console.error("Error:", err);
        Swal.fire(
          "Gagal",
          err.response?.data?.error || "Gagal menghapus kelas",
          "error"
        );
      }
    }
  };

  const viewStudents = (kelas) => {
    navigate(`/superadmin/kelola-siswa/${kelas.id}`, {
      state: {
        namaKelas: kelas.namaKelas,
        fromPage: "kelola-kelas",
      },
    });
  };

  const handleCloseModal = () => {
    setFormVisible(false);
    resetForm();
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
                  Kelola Kelas
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Kelola data kelas di sistem
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setForm({ kodeKelas: "", namaKelas: "", waliKelasId: "" });
                setFormVisible(true);
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all duration-200 hover:scale-105 font-medium text-sm"
            >
              <FiPlus className="text-sm" />
              Tambah Kelas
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
                  placeholder="Cari kelas berdasarkan nama, kode, jurusan, atau wali kelas..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="block w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>

              <button
                onClick={async () => {
                  await fetchKelas();
                  setSearchTerm("");
                }}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <FiRefreshCw className="text-sm" /> Reset
              </button>
            </div>

            <div className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-sm">
              <FiUsers className="w-3 h-3 mr-1.5" />
              <span className="text-xs font-semibold">
                Total: {filteredKelas.length} kelas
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
                      <FiPlus className="text-lg" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {isEditMode ? "Edit Kelas" : "Tambah Kelas Baru"}
                      </h3>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {isEditMode
                          ? "Perbarui data kelas yang sudah ada"
                          : "Lengkapi data kelas untuk ditambahkan ke sistem"}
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
                        Kode Kelas <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="kodeKelas"
                        placeholder="Contoh: XII-RPL-1"
                        value={form.kodeKelas}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nama Kelas <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="namaKelas"
                        placeholder="Contoh: XII RPL 1"
                        value={form.namaKelas}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Jurusan <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="jurusanId"
                        value={form.jurusanId}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm"
                      >
                        <option value="">Pilih Jurusan</option>
                        {jurusanList.map((jurusan) => (
                          <option key={jurusan.id} value={jurusan.id}>
                            {jurusan.kodeJurusan} - {jurusan.namaJurusan}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Wali Kelas
                      </label>
                      <div className="relative wali-kelas-dropdown">
                        <div
                          onClick={() =>
                            setIsWaliKelasDropdownOpen(!isWaliKelasDropdownOpen)
                          }
                          className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-sm cursor-pointer bg-white flex justify-between items-center"
                        >
                          <span
                            className={
                              form.waliKelasId
                                ? "text-gray-900"
                                : "text-gray-500"
                            }
                          >
                            {form.waliKelasId
                              ? (() => {
                                  const selectedGuru = guruList.find(
                                    (g) => g.id.toString() === form.waliKelasId
                                  );
                                  return selectedGuru
                                    ? `${
                                        selectedGuru.name || selectedGuru.nama
                                      } - ${selectedGuru.nip}`
                                    : "Pilih Wali Kelas (Opsional)";
                                })()
                              : "Pilih Wali Kelas (Opsional)"}
                          </span>
                          <svg
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isWaliKelasDropdownOpen ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>

                        {isWaliKelasDropdownOpen && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                            <div className="p-2 border-b border-gray-200">
                              <input
                                type="text"
                                placeholder="Cari guru..."
                                value={waliKelasSearch}
                                onChange={(e) =>
                                  setWaliKelasSearch(e.target.value)
                                }
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                            <div className="max-h-40 overflow-y-auto">
                              <div
                                onClick={() => {
                                  setForm({ ...form, waliKelasId: "" });
                                  setIsWaliKelasDropdownOpen(false);
                                  setWaliKelasSearch("");
                                }}
                                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-500 border-b border-gray-100"
                              >
                                Pilih Wali Kelas (Opsional)
                              </div>
                              {guruList
                                .filter(
                                  (guru) =>
                                    !waliKelasSearch ||
                                    (guru.name || guru.nama)
                                      .toLowerCase()
                                      .includes(
                                        waliKelasSearch.toLowerCase()
                                      ) ||
                                    guru.nip
                                      .toLowerCase()
                                      .includes(waliKelasSearch.toLowerCase())
                                )
                                .map((guru) => (
                                  <div
                                    key={guru.id}
                                    onClick={() => {
                                      setForm({
                                        ...form,
                                        waliKelasId: guru.id.toString(),
                                      });
                                      setIsWaliKelasDropdownOpen(false);
                                      setWaliKelasSearch("");
                                    }}
                                    className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm border-b border-gray-100 last:border-b-0"
                                  >
                                    {guru.name || guru.nama} - {guru.nip}
                                  </div>
                                ))}
                              {guruList.filter(
                                (guru) =>
                                  !waliKelasSearch ||
                                  (guru.name || guru.nama)
                                    .toLowerCase()
                                    .includes(waliKelasSearch.toLowerCase()) ||
                                  guru.nip
                                    .toLowerCase()
                                    .includes(waliKelasSearch.toLowerCase())
                              ).length === 0 &&
                                waliKelasSearch && (
                                  <div className="px-3 py-2 text-sm text-gray-500 text-center">
                                    Tidak ada guru yang ditemukan
                                  </div>
                                )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                    >
                      {isEditMode ? "Perbarui Kelas" : "Tambah Kelas"}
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
            <p className="mt-3 text-gray-500 text-sm">Memuat data kelas...</p>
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
                      Kode Kelas
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Nama Kelas
                    </th>

                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Jurusan
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
                      Wali Kelas
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                      Siswa
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredKelas.length > 0 ? (
                    filteredKelas.map((kelas, index) => (
                      <tr
                        key={kelas.id}
                        className={`${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        } hover:bg-blue-50 transition-colors duration-200`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs font-semibold text-gray-900">
                            {kelas.kodeKelas}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs font-medium text-gray-900">
                            {kelas.namaKelas}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs font-medium text-gray-900">
                            {kelas.jurusan?.kode || "-"}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-xs text-gray-700">
                            {kelas.waliKelas || (
                              <span className="text-gray-400 italic text-xs">
                                Belum ditentukan
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <button
                            onClick={() => viewStudents(kelas)}
                            className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-medium transition-colors text-xs bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-md cursor-pointer"
                            title="Lihat daftar siswa"
                          >
                            <FiUsers className="w-3 h-3" />
                            <span>{kelas.jumlahSiswa || 0}</span>
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className="flex gap-1 justify-center">
                            <button
                              onClick={() => handleEdit(kelas)}
                              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1 shadow-sm"
                              title="Edit Kelas"
                            >
                              <svg
                                className="w-3 h-3"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                handleDelete(kelas.id, kelas.namaKelas)
                              }
                              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-1 shadow-sm"
                              title="Hapus Kelas"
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
                      <td colSpan="8" className="px-4 py-8 text-center">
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
                            Tidak ada data kelas
                          </p>
                          <p className="text-xs text-gray-400">
                            Kelas yang Anda cari tidak ditemukan atau belum ada
                            data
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

export default KelolaKelas;
