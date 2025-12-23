import { useEffect, useState } from "react";
import API from "../../../../api/api";
import { FiUsers, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const KelolaGuru = () => {
  const navigate = useNavigate();
  const [dataGuru, setDataGuru] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    nip: "",
    noHp: "",
    role: "guru",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const token = localStorage.getItem("token");

  const axiosConfig = {
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchGuru = async (page = 1) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (search) {
        params.append("search", search);
      }

      if (roleFilter !== "all") {
        params.append("role", roleFilter);
      }

      const res = await API.get(
        `/superadmin/teachers/all?${params}`,
        axiosConfig
      );

      setDataGuru(res.data.data);
      setPagination({
        ...pagination,
        page: res.data.pagination.page,
        total: res.data.pagination.total,
        totalPages: res.data.pagination.totalPages,
      });
    } catch (err) {
      console.error("Gagal mengambil data guru:", err);
      Swal.fire("Error!", "Gagal mengambil data guru", "error");
    }
  };

  useEffect(() => {
    fetchGuru(1);
  }, [search, roleFilter]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleRoleFilterChange = (e) => {
    setRoleFilter(e.target.value);
  };

  const handleCloseModal = () => {
    setFormVisible(false);
    setErrorMsg("");
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCloseModal();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.name.trim() || !form.email.trim() || !form.nip.trim()) {
      setErrorMsg("Nama, email, dan NIP tidak boleh kosong.");
      Swal.fire("Gagal", "Nama, email, dan NIP tidak boleh kosong.", "error");
      return;
    }

    const payload = {
      nama: form.name,
      email: form.email,
      nip: form.nip,
      noHp: form.noHp,
      role: form.role,
    };

    try {
      // Menggunakan endpoint teacher management yang sudah dibuat
      await API.post("/superadmin/teachers", payload, axiosConfig);

      const roleLabel = form.role === "bk" ? "BK" : "Guru";
      Swal.fire(
        "Berhasil!",
        `${roleLabel} baru berhasil ditambahkan!`,
        "success"
      );

      setForm({ name: "", email: "", nip: "", noHp: "", role: "guru" });
      handleCloseModal();
      fetchGuru(1);
    } catch (err) {
      let msg = "Terjadi kesalahan saat menyimpan.";
      if (
        err.response &&
        err.response.data &&
        (err.response.data.error || err.response.data.message)
      ) {
        msg = err.response.data.error || err.response.data.message;
      }
      setErrorMsg(msg);
      Swal.fire("Gagal", msg, "error");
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
                <FiUsers className="text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                  Kelola Guru & BK
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Kelola data guru dan konselor BK di sistem
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setForm({
                  name: "",
                  email: "",
                  nip: "",
                  noHp: "",
                  role: "guru",
                });
                setFormVisible(true);
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all duration-200 hover:scale-105 font-medium text-sm"
            >
              <FiPlus className="text-sm" />
              Tambah Guru/BK
            </button>
          </div>
        </div>

        {/* Filter dan Search */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 mb-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Cari nama, email, atau NIP..."
                  value={search}
                  onChange={handleSearchChange}
                  className="block w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
                />
              </div>

              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={handleRoleFilterChange}
                  className="appearance-none bg-white border border-gray-300 px-3 py-2 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 cursor-pointer min-w-[120px] text-sm"
                >
                  <option value="all">Semua Role</option>
                  <option value="guru">Guru</option>
                  <option value="bk">BK</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-sm">
              <FiUsers className="w-3 h-3 mr-1.5" />
              <span className="text-xs font-semibold">
                Total: {pagination.total} data
              </span>
            </div>
          </div>
        </div>

        {/* Modern Modal */}
        {formVisible && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={handleBackdropClick}
          >
            <div className="bg-white rounded-xl w-full max-w-2xl mx-auto shadow-xl border border-gray-200 overflow-hidden">
              {/* Header dengan tema biru */}
              <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600">
                      <FiUsers className="text-white text-lg" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-blue-800">
                        Tambah Guru/BK Baru
                      </h3>
                      <p className="text-sm text-blue-600">
                        Lengkapi data untuk menambahkan pengguna baru
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="p-1.5 hover:bg-white/50 rounded-lg transition-colors duration-200 group"
                  >
                    <FiX className="text-lg text-gray-500 group-hover:text-gray-700" />
                  </button>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        name="name"
                        placeholder="Masukkan nama lengkap"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-sm transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        placeholder="Masukkan email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-sm transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        NIP
                      </label>
                      <input
                        type="text"
                        name="nip"
                        placeholder="Masukkan NIP"
                        value={form.nip}
                        onChange={handleChange}
                        required
                        className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-sm transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        No. HP (Opsional)
                      </label>
                      <input
                        type="text"
                        name="noHp"
                        placeholder="Masukkan nomor HP"
                        value={form.noHp}
                        onChange={handleChange}
                        className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-sm transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-sm transition-all duration-200"
                    >
                      <option value="guru">Guru</option>
                      <option value="bk">BK</option>
                    </select>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                    >
                      Simpan Data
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

        <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    NIP
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    NAMA
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider hidden md:table-cell">
                    EMAIL
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    NO. HP
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    ROLE
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    WALI KELAS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dataGuru.length > 0 ? (
                  dataGuru.map((guru) => (
                    <tr
                      key={guru.id}
                      className="hover:bg-blue-50/30 transition-colors duration-150"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900">
                          {guru.nip || "-"}
                        </div>
                      </td>
                      <td
                        className="px-4 py-3 cursor-pointer transition-colors duration-200"
                        onClick={() =>
                          navigate("/superadmin/detail-guru", {
                            state: {
                              guru: guru,
                              fromPage: "kelola-guru",
                            },
                          })
                        }
                      >
                        <div className="text-sm font-bold text-slate-900 hover:text-blue-600">
                          {guru.nama}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap hidden md:table-cell">
                        <div
                          className="text-sm text-slate-600 truncate max-w-xs"
                          title={guru.email}
                        >
                          {guru.email}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {guru.noHp || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            guru.role === "bk"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {guru.role === "bk" ? "BK" : "Guru"}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        {guru.waliKelas ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm">
                            {guru.waliKelas}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <FiUsers className="text-2xl text-gray-300 mb-2" />
                        <h3 className="text-sm font-semibold text-slate-900 mb-1">
                          Tidak Ada Data Guru
                        </h3>
                        <p className="text-slate-600 text-xs">
                          Belum ada data guru/BK terdaftar.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="text-xs text-slate-600">
                Menampilkan {(pagination.page - 1) * pagination.limit + 1} -{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                dari {pagination.total} data
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchGuru(Math.max(1, pagination.page - 1))}
                  disabled={pagination.page === 1}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <div className="flex gap-1">
                  {Array.from(
                    { length: Math.min(5, pagination.totalPages) },
                    (_, i) => {
                      const page =
                        pagination.page <= 3
                          ? i + 1
                          : pagination.page >= pagination.totalPages - 2
                          ? pagination.totalPages - 4 + i
                          : pagination.page - 2 + i;
                      return page;
                    }
                  ).map((page) => (
                    <button
                      key={page}
                      onClick={() => fetchGuru(page)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        page === pagination.page
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                          : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
                      } transition-all duration-200`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() =>
                    fetchGuru(
                      Math.min(pagination.totalPages, pagination.page + 1)
                    )
                  }
                  disabled={pagination.page === pagination.totalPages}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KelolaGuru;
