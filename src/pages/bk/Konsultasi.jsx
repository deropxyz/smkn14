import React, { useEffect, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiFileText,
  FiCalendar,
} from "react-icons/fi";
import konsultasiAPI from "../../api/konsultasi";
import bkAPI from "../../api/bk";

const KonsultasiBK = () => {
  const [konsultasi, setKonsultasi] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showDetail, setShowDetail] = useState(false);
  const [detailData, setDetailData] = useState(null);

  // Form state
  const [form, setForm] = useState({
    studentId: "",
    judul: "",
    deskripsi: "",
    tanggal: new Date().toISOString().split("T")[0],
  });
  const [formError, setFormError] = useState("");

  // Student search
  const [studentSearch, setStudentSearch] = useState("");
  const [students, setStudents] = useState([]);
  const [showStudentList, setShowStudentList] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Toast notification
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  useEffect(() => {
    fetchKonsultasi();
  }, [page, search]);

  const fetchKonsultasi = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search; // Ubah dari studentId ke search

      const res = await konsultasiAPI.getAll(params);
      setKonsultasi(res.data?.data || []);
      setTotalPages(res.data?.pagination?.totalPages || 1);
    } catch (err) {
      console.error("Error fetching konsultasi:", err);
      setKonsultasi([]);
    }
    setLoading(false);
  };

  const searchStudents = async (query) => {
    if (!query || query.length < 2) {
      setStudents([]);
      setShowStudentList(false);
      return;
    }

    try {
      const res = await bkAPI.searchStudents(query);
      console.log("Search students response:", res.data);
      setStudents(res.data || []);
      setShowStudentList(true);
    } catch (err) {
      console.error("Error searching students:", err);
      setStudents([]);
      setShowStudentList(false);
    }
  };

  const handleStudentSearch = (e) => {
    const value = e.target.value;
    setStudentSearch(value);
    searchStudents(value);
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setForm({ ...form, studentId: student.id });
    setStudentSearch(student.user.name);
    setShowStudentList(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setFormError("");
  };

  const handleOpenForm = () => {
    setShowForm(true);
    setEditMode(false);
    setForm({
      studentId: "",
      judul: "",
      deskripsi: "",
      tanggal: new Date().toISOString().split("T")[0],
    });
    setStudentSearch("");
    setSelectedStudent(null);
    setFormError("");
  };

  const handleEdit = async (item) => {
    setEditMode(true);
    setSelectedId(item.id);
    setForm({
      studentId: item.studentId,
      judul: item.judul,
      deskripsi: item.deskripsi,
      tanggal: new Date(item.tanggal).toISOString().split("T")[0],
    });
    setSelectedStudent(item.student);
    setStudentSearch(item.student?.user?.name || "");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.studentId || !form.judul || !form.deskripsi) {
      setFormError("Semua field wajib diisi");
      return;
    }

    try {
      if (editMode) {
        await konsultasiAPI.update(selectedId, form);
        showToast("Konsultasi berhasil diperbarui", "success");
      } else {
        await konsultasiAPI.create(form);
        showToast("Konsultasi berhasil ditambahkan", "success");
      }

      setShowForm(false);
      fetchKonsultasi();
      resetForm();
    } catch (err) {
      console.error("Error saving konsultasi:", err);
      setFormError(
        err?.response?.data?.message || "Gagal menyimpan konsultasi"
      );
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus konsultasi ini?")) return;

    try {
      await konsultasiAPI.delete(id);
      showToast("Konsultasi berhasil dihapus", "success");
      fetchKonsultasi();
    } catch (err) {
      console.error("Error deleting konsultasi:", err);
      showToast("Gagal menghapus konsultasi", "error");
    }
  };

  const handleShowDetail = async (id) => {
    try {
      const res = await konsultasiAPI.getById(id);
      setDetailData(res.data?.data || null);
      setShowDetail(true);
    } catch (err) {
      console.error("Error fetching detail:", err);
      showToast("Gagal mengambil detail konsultasi", "error");
    }
  };

  const resetForm = () => {
    setForm({
      studentId: "",
      judul: "",
      deskripsi: "",
      tanggal: new Date().toISOString().split("T")[0],
    });
    setStudentSearch("");
    setSelectedStudent(null);
    setFormError("");
    setEditMode(false);
    setSelectedId(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
                <FiFileText className="text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                  Konsultasi Siswa
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Kelola data konsultasi dengan siswa
                </p>
              </div>
            </div>
            <button
              onClick={handleOpenForm}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-sm transition-all"
            >
              <FiPlus /> Tambah Konsultasi
            </button>
          </div>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Konsultasi</p>
                <p className="text-2xl font-bold text-gray-800">
                  {konsultasi.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FiFileText className="text-blue-600 text-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex items-center gap-2">
            <FiSearch className="text-gray-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama siswa atau NISN..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="flex-1 outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tanggal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Siswa
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Judul
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  BK
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Loading...
                  </td>
                </tr>
              ) : konsultasi.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Tidak ada data konsultasi
                  </td>
                </tr>
              ) : (
                konsultasi.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDate(item.tanggal)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {item.student?.user?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        NISN: {item.student?.nisn} •{" "}
                        {item.student?.classroom?.namaKelas || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <button
                        onClick={() => handleShowDetail(item.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {item.judul}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.bk?.name}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 flex items-center justify-between border-t">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Halaman {page} dari {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {editMode ? "Edit Konsultasi" : "Tambah Konsultasi"}
                  </h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <FiX className="text-xl" />
                  </button>
                </div>

                {formError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Pilih Siswa */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pilih Siswa <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={studentSearch}
                        onChange={handleStudentSearch}
                        placeholder="Ketik nama siswa..."
                        disabled={editMode}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                      {showStudentList && students.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                          {students.map((student) => (
                            <button
                              key={student.id}
                              type="button"
                              onClick={() => handleSelectStudent(student)}
                              className="w-full px-4 py-2 text-left hover:bg-gray-50 border-b last:border-b-0"
                            >
                              <div className="font-medium">
                                {student.user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {student.classroom?.namaKelas || "-"} • NISN:{" "}
                                {student.nisn}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {selectedStudent && (
                      <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-blue-900">
                          Siswa dipilih: {selectedStudent.user?.name}
                        </p>
                        <p className="text-xs text-blue-700">
                          {selectedStudent.classroom?.namaKelas || "-"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Tanggal */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tanggal <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="tanggal"
                      value={form.tanggal}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Judul */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Judul Konsultasi <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="judul"
                      value={form.judul}
                      onChange={handleFormChange}
                      placeholder="Masukkan judul konsultasi"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Deskripsi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Deskripsi <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="deskripsi"
                      value={form.deskripsi}
                      onChange={handleFormChange}
                      placeholder="Masukkan deskripsi konsultasi..."
                      rows="6"
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        resetForm();
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      {editMode ? "Perbarui" : "Simpan"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {showDetail && detailData && (
          <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Detail Konsultasi
                  </h2>
                  <button
                    onClick={() => {
                      setShowDetail(false);
                      setDetailData(null);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <FiX className="text-xl" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 pb-4 border-b">
                    <FiCalendar className="text-gray-400 mt-1" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Tanggal</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(detailData.tanggal)}
                      </p>
                    </div>
                  </div>

                  <div className="pb-4 border-b">
                    <p className="text-sm text-gray-600 mb-1">Siswa</p>
                    <p className="font-medium text-gray-900">
                      {detailData.student?.user?.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {detailData.student?.classroom?.namaKelas || "-"} • NISN:{" "}
                      {detailData.student?.nisn}
                    </p>
                  </div>

                  <div className="pb-4 border-b">
                    <p className="text-sm text-gray-600 mb-1">Konselor (BK)</p>
                    <p className="font-medium text-gray-900">
                      {detailData.bk?.name}
                    </p>
                  </div>

                  <div className="pb-4 border-b">
                    <p className="text-sm text-gray-600 mb-1">Judul</p>
                    <p className="font-medium text-gray-900">
                      {detailData.judul}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Deskripsi</p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {detailData.deskripsi}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <button
                    onClick={() => {
                      setShowDetail(false);
                      setDetailData(null);
                    }}
                    className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast.show && (
          <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
            <div
              className={`px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 ${
                toast.type === "success"
                  ? "bg-green-500 text-white"
                  : "bg-red-500 text-white"
              }`}
            >
              {toast.type === "success" ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KonsultasiBK;
