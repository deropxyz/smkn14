import React, { useState, useEffect } from "react";
import kajurAPI from "../../../api/kajur";
import academicYearAPI from "../../../api/academicYear";
import API from "../../../api/api";

const ExportPoinSiswaKajur = () => {
  const [bulan, setBulan] = useState("");
  const [tahunAjaranId, setTahunAjaranId] = useState("");
  const [kelasId, setKelasId] = useState("");
  const [tahunAjaranList, setTahunAjaranList] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [jurusanInfo, setJurusanInfo] = useState(null);

  // Auto preview on filter change
  useEffect(() => {
    if (!jurusanInfo) return;

    let ignore = false;
    const fetchPreview = async () => {
      setPreviewError("");
      setPreviewLoading(true);
      try {
        const params = {};
        if (bulan) params.bulan = bulan;
        if (tahunAjaranId) params.tahunAjaranId = tahunAjaranId;
        if (kelasId) params.kelasId = kelasId;

        const res = await kajurAPI.previewPoinSiswa(params);
        if (!ignore) {
          setPreview(res.data.data || []);
          if ((res.data.data || []).length === 0)
            setPreviewError("Data tidak ditemukan untuk jurusan ini.");
        }
      } catch (err) {
        if (!ignore) setPreviewError("Gagal mengambil data preview");
      }
      if (!ignore) setPreviewLoading(false);
    };
    fetchPreview();
    return () => {
      ignore = true;
    };
  }, [bulan, tahunAjaranId, kelasId, jurusanInfo]);

  useEffect(() => {
    // Fetch jurusan info dari kajur yang sedang login
    const fetchJurusanInfo = async () => {
      try {
        const response = await kajurAPI.getJurusanInfo();
        setJurusanInfo(response.data.data);
      } catch (err) {
        console.error("Error fetching jurusan info:", err);
      }
    };

    // Fetch academic years
    academicYearAPI
      .getAll()
      .then((response) => {
        const years = response.data.data || [];
        setTahunAjaranList(years);

        // Auto-select current academic year
        academicYearAPI
          .getCurrent()
          .then((currentResponse) => {
            const currentYear = currentResponse.data.data;
            if (currentYear && !tahunAjaranId) {
              setTahunAjaranId(currentYear.id);
            }
          })
          .catch(console.error);
      })
      .catch(console.error);

    fetchJurusanInfo();
  }, []);

  // Fetch kelas list berdasarkan jurusan
  useEffect(() => {
    if (!jurusanInfo) return;

    const fetchKelasList = async () => {
      try {
        const response = await API.get("/kajur/classes");
        setKelasList(response.data.classes || []);
      } catch (err) {
        console.error("Error fetching classes:", err);
      }
    };

    fetchKelasList();
  }, [jurusanInfo]);

  const handleExport = async () => {
    if (!jurusanInfo) return;

    setLoading(true);
    try {
      const params = {};
      if (bulan) params.bulan = bulan;
      if (tahunAjaranId) params.tahunAjaranId = tahunAjaranId;
      if (kelasId) params.kelasId = kelasId;

      const res = await kajurAPI.exportPoinSiswa(params);
      const blob = new Blob([res.data], { type: res.headers["content-type"] });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `poin_siswa_${jurusanInfo.kodeJurusan}_export.xlsx`;
      link.click();
    } catch (err) {
      alert("Gagal export poin siswa");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition-colors duration-200 text-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span className="font-medium">Kembali</span>
          </button>
        </div>

        {/* Header Section */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-md flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                Export Poin Siswa Jurusan
              </h1>
              <p className="text-gray-600 text-xs mt-0.5">
                Download rekap poin siswa jurusan {jurusanInfo?.namaJurusan}{" "}
                dalam format Excel
              </p>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-4 mb-4">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-5 h-5 bg-indigo-100 rounded-full flex items-center justify-center">
              <svg
                className="w-3 h-3 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
            </div>
            <h2 className="text-md font-bold text-gray-900">Filter Data</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filter Bulan */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Bulan (YYYY-MM)
              </label>
              <input
                type="month"
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
              />
            </div>

            {/* Filter Tahun Ajaran */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Tahun Ajaran
              </label>
              <select
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                value={tahunAjaranId}
                onChange={(e) => setTahunAjaranId(e.target.value)}
              >
                <option value="">-- Semua Tahun Ajaran --</option>
                {tahunAjaranList.map((ta) => (
                  <option key={ta.id} value={ta.id}>
                    {ta.nama} {ta.isActive ? "(Aktif)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Kelas */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Kelas
              </label>
              <select
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                value={kelasId}
                onChange={(e) => setKelasId(e.target.value)}
              >
                <option value="">-- Semua Kelas --</option>
                {kelasList.map((kelas) => (
                  <option key={kelas.id} value={kelas.id}>
                    {kelas.kodeKelas}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Export Button */}
          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={handleExport}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  <span>Export Poin Siswa (Excel)</span>
                </>
              )}
            </button>

            {/* Statistics Badge */}
            {preview.length > 0 && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-md px-3 py-1.5">
                <div className="flex items-center space-x-2">
                  <svg
                    className="w-3 h-3 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span className="text-indigo-800 font-medium text-xs">
                    {preview.length} siswa ditemukan
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview Section */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-3 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 bg-indigo-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <h2 className="text-md font-bold text-gray-900">Preview</h2>
            </div>
          </div>

          <div className="max-h-60 overflow-auto">
            {previewLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="flex items-center space-x-3">
                  <svg
                    className="animate-spin h-5 w-5 text-indigo-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className="text-gray-600 text-sm">
                    Memuat preview data...
                  </span>
                </div>
              </div>
            ) : previewError ? (
              <div className="p-4">
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                  <div className="flex items-center space-x-2">
                    <svg
                      className="w-4 h-4 text-amber-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                    <span className="text-amber-800 text-sm">
                      {previewError}
                    </span>
                  </div>
                </div>
              </div>
            ) : preview.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                Tidak ada data untuk ditampilkan
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-20 whitespace-nowrap">
                        NISN
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-32 whitespace-nowrap">
                        Nama
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-20 whitespace-nowrap">
                        Kelas
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-20 whitespace-nowrap">
                        Angkatan
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-20 whitespace-nowrap">
                        Score
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-red-600 uppercase tracking-wider min-w-20 bg-red-50 whitespace-nowrap">
                        Jml Pelanggaran
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-red-600 uppercase tracking-wider min-w-28 bg-red-50 whitespace-nowrap">
                        Poin Pel
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-green-600 uppercase tracking-wider min-w-20 bg-green-50 whitespace-nowrap">
                        Jml Prestasi
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-green-600 uppercase tracking-wider min-w-28 bg-green-50 whitespace-nowrap">
                        Poin Pres
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-blue-600 uppercase tracking-wider min-w-20 bg-blue-50 whitespace-nowrap">
                        Jml Penanganan
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-blue-600 uppercase tracking-wider min-w-28 bg-blue-50 whitespace-nowrap">
                        Poin Pen
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {preview.map((siswa, index) => (
                      <tr
                        key={siswa.id}
                        className="hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
                          {siswa.nisn}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                          {siswa.name}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
                          {siswa.kelas}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">
                          {siswa.angkatan}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              siswa.totalScore > 100
                                ? "text-red-600"
                                : siswa.totalScore > 50
                                ? "text-yellow-600"
                                : "text-green-600"
                            }`}
                          >
                            {siswa.totalScore}
                          </span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-red-700 bg-red-50">
                          {siswa.pelanggaran}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-red-700 bg-red-50">
                          {siswa.totalPoinPelanggaran ||
                            siswa.poinPelanggaran ||
                            0}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-green-700 bg-green-50">
                          {siswa.prestasi}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-green-700 bg-green-50">
                          {siswa.totalPoinPrestasi || siswa.poinPrestasi || 0}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-blue-700 bg-blue-50">
                          {siswa.jmlPenanganan}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-blue-700 bg-blue-50">
                          {siswa.totalPoinPenanganan || 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg shadow p-4">
          <div className="flex items-start space-x-2">
            <div className="flex-shrink-0 mt-0.5">
              <svg
                className="w-4 h-4 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-indigo-900 mb-2">
                Informasi Export Poin Siswa Jurusan
              </h3>
              <div className="space-y-1 text-xs text-indigo-800">
                <p>
                  • <span className="font-medium">Data Otomatis:</span> Hanya
                  menampilkan siswa dari jurusan yang Anda ampu
                </p>
                <p>
                  • <span className="font-medium">Rekap Lengkap:</span> Poin
                  pelanggaran, prestasi, dan penanganan setiap siswa
                </p>
                <p>
                  • <span className="font-medium">Color Coding:</span> Merah
                  (pelanggaran), Hijau (prestasi), Biru (penanganan)
                </p>
                <p>
                  • <span className="font-medium">Format Output:</span> File
                  Excel (.xlsx) untuk analisis lebih lanjut
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportPoinSiswaKajur;
