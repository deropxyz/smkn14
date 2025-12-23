import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { FiArrowLeft, FiUsers } from "react-icons/fi";
import API from "../../api/api";

const DaftarSiswaKelas = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const className = location.state?.className || "Kelas";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    fetchStudents();
  }, [classId, page, search]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      let query = `/kajur/kelas/${classId}/siswa?limit=${limit}&offset=${
        (page - 1) * limit
      }`;
      if (search) query += `&search=${encodeURIComponent(search)}`;

      const response = await API.get(query);
      setStudents(response.data.students || []);
      setTotal(response.data.total || 0);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/kajur")}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <FiArrowLeft className="text-lg" />
              </button>
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shadow-md">
                <FiUsers className="text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                  Daftar Siswa - {className}
                </h1>
                <p className="text-slate-600 mt-0.5 text-xs">
                  Lihat dan kelola siswa di kelas ini
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
            <h2 className="text-base font-bold text-slate-800">
              Total {total} Siswa
            </h2>
            <input
              type="text"
              className="border border-slate-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Cari nama/NISN siswa..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{ minWidth: 220 }}
            />
          </div>

          <div className="overflow-x-auto rounded-xl">
            {loading ? (
              <div className="py-8 text-center">Loading...</div>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-blue-50 text-blue-900">
                    <th className="py-2 px-3 text-left font-semibold">NISN</th>
                    <th className="py-2 px-3 text-left font-semibold">Nama</th>
                    <th className="py-2 px-3 text-left font-semibold">
                      Angkatan
                    </th>
                    <th className="py-2 px-3 text-left font-semibold">Email</th>
                    <th className="py-2 px-3 text-center font-semibold">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((siswa) => (
                    <tr
                      key={siswa.nisn}
                      className="border-b hover:bg-blue-50 transition"
                    >
                      <td className="py-2 px-3">{siswa.nisn}</td>
                      <td className="py-2 px-3 font-medium">
                        {siswa.user?.name}
                      </td>
                      <td className="py-2 px-3">{siswa.angkatan?.tahun}</td>
                      <td className="py-2 px-3">{siswa.user?.email}</td>
                      <td className="py-2 px-3 text-center">
                        <button
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg font-semibold text-xs shadow"
                          onClick={() => navigate(`/kajur/siswa/${siswa.nisn}`)}
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="flex justify-end gap-2 mt-4">
            <button
              className="px-3 py-1 rounded bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            <span className="text-xs py-1">
              Page {page} of {Math.ceil(total / limit) || 1}
            </span>
            <button
              className="px-3 py-1 rounded bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-50"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(total / limit)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DaftarSiswaKelas;
