import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import API from "../../api/api";
import { FiArrowLeft, FiSearch, FiUser, FiChevronRight } from "react-icons/fi";

const DaftarSiswa = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const className = location.state?.className || "";

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [classInfo, setClassInfo] = useState(null);

  const token = localStorage.getItem("token");
  const axiosConfig = {
    headers: { Authorization: `Bearer ${token}` },
  };

  useEffect(() => {
    fetchStudents();
  }, [classId]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await API.get(
        `/kajur/classes/${classId}/students`,
        axiosConfig
      );
      setStudents(response.data.students || []);
      setClassInfo(response.data.classroom || null);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(
    (student) =>
      student.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.nisn.includes(searchTerm)
  );

  const handleStudentClick = (studentId) => {
    navigate(`/kajur/siswa/${studentId}`, {
      state: { className, classId },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#003366]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <button
            onClick={() => navigate("/kajur/kelas")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#003366] mb-4 transition-colors"
          >
            <FiArrowLeft />
            <span>Kembali ke Daftar Kelas</span>
          </button>

          <h1 className="text-2xl font-bold text-[#003366] mb-2">
            Daftar Siswa - {className || classInfo?.namaKelas}
          </h1>

          {classInfo && (
            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
              <span>Kode: {classInfo.kodeKelas}</span>
              <span>•</span>
              <span>{filteredStudents.length} siswa</span>
              {classInfo.waliKelas && (
                <>
                  <span>•</span>
                  <span>Wali Kelas: {classInfo.waliKelas.user.name}</span>
                </>
              )}
            </div>
          )}

          {/* Search */}
          <div className="mt-4 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari siswa berdasarkan nama atau NISN..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#003366] focus:border-transparent"
            />
          </div>
        </div>

        {/* Students List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredStudents.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredStudents.map((student, index) => (
                <div
                  key={student.id}
                  onClick={() => handleStudentClick(student.id)}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full text-[#003366] font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-[#003366] transition-colors">
                        {student.user.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        NISN: {student.nisn}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">
                        Skor: {student.totalScore}
                      </p>
                      <p className="text-xs text-gray-500">
                        {student.gender === "L" ? "Laki-laki" : "Perempuan"}
                      </p>
                    </div>
                    <FiChevronRight className="text-gray-400 group-hover:text-[#003366] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FiUser className="mx-auto text-gray-400 mb-3" size={48} />
              <p className="text-gray-500">
                {searchTerm
                  ? "Tidak ada siswa yang sesuai dengan pencarian"
                  : "Tidak ada siswa di kelas ini"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DaftarSiswa;
