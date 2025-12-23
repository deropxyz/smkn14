import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import { FiUsers, FiChevronRight } from "react-icons/fi";

const DaftarKelas = () => {
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [jurusanInfo, setJurusanInfo] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const axiosConfig = {
    headers: { Authorization: `Bearer ${token}` },
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await API.get("/kajur/classes", axiosConfig);
      setClasses(response.data.classes || []);
      setJurusanInfo(response.data.jurusan || null);
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClassClick = (classId, className) => {
    navigate(`/kajur/kelas/${classId}/siswa`, { state: { className } });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#003366]"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-6 mb-6 border border-slate-200">
        {jurusanInfo && (
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#003366]">
              {jurusanInfo.nama}
            </h2>
            <p className="text-sm text-gray-600">
              Kepala Jurusan: {jurusanInfo.kajur?.user?.name || "-"}
            </p>
          </div>
        )}
        <p className="text-gray-600">Total {classes.length} kelas</p>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.length > 0 ? (
          classes.map((kelas) => (
            <div
              key={kelas.id}
              onClick={() => handleClassClick(kelas.id, kelas.namaKelas)}
              className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#003366] group-hover:text-blue-600 transition-colors">
                    {kelas.namaKelas}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {kelas.kodeKelas}
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <FiUsers className="text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {kelas.studentCount || 0} siswa
                    </span>
                  </div>
                  {kelas.waliKelas && (
                    <p className="text-xs text-gray-500 mt-2">
                      Wali Kelas: {kelas.waliKelas.user.name}
                    </p>
                  )}
                </div>
                <FiChevronRight className="text-gray-400 group-hover:text-blue-600 transition-colors" />
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-xl shadow-sm">
            <FiUsers className="mx-auto text-gray-400 mb-3" size={48} />
            <p className="text-gray-500">Tidak ada kelas di jurusan ini</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DaftarKelas;
