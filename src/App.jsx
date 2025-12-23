import ManajemenResiko from "./pages/bk/ManajemenResiko";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MainLayout from "./layouts/MainLayout";
import SiswaDashboard from "./pages/siswa/SiswaDashboard";
import { ImportSiswa, ImportPelanggaran, ImportPrestasi } from "./pages/import";
// Import all superadmin components from the new structured folders
import {
  DetailSiswa,
  KelolaKelas,
  DetailKelas,
  KelolaGuru,
  DetailGuru,
  KelolaAngkatan,
  DetailAngkatan,
} from "./pages/superadmin";

import { KelolaJurusan } from "./pages/superadmin/academic/jurusan";

import { ExportLaporan, ExportPoinSiswa } from "./pages/bk/export";

import {
  DashboardBK,
  MonitoringSiswa,
  StudentList,
  StudentDetail,
  AutomasiSuratPeringatanPage,
  AdjustmentPoin,
  ValidasiLaporan,
} from "./pages/bk";
import KonsultasiBK from "./pages/bk/Konsultasi";

import { DashboardWaliKelas, DetailSiswaWK } from "./pages/guru/walikelas";
import {
  ExportLaporanWK,
  ExportPoinSiswaWK,
} from "./pages/guru/walikelas/export";

import {
  LaporanPelanggaran,
  RekapHistori,
  DetailLaporan,
  TambahLaporan,
  EditLaporan,
} from "./pages/reports";

import { KelolaPelanggaran, KelolaPrestasi, Kategori } from "./pages/master";
import PilihKelas from "./pages/superadmin/users/students/PilihKelas";
import DaftarSiswa from "./pages/superadmin/users/students/DaftarSiswa";
import SiswaNotifikasi from "./pages/siswa/SiswaNotifikasi";
import SiswaProfile from "./pages/siswa/SiswaProfile";
import DashboardGuru from "./pages/guru/DashboardGuru";
import ReportsGuru from "./pages/guru/ReportsGuru";
import ProfileGuru from "./pages/guru/ProfileGuru";
import JurusanReports from "./pages/guru/jurusan/index.jsx";
import KepalaJurusanPage from "./pages/kajur/index";
import DaftarSiswaKelas from "./pages/kajur/DaftarSiswaKelas";
import DetailSiswaKajur from "./pages/kajur/DetailSiswa";
import { ExportLaporanKajur, ExportPoinSiswaKajur } from "./pages/kajur/export";
import WaliKelasPage from "./pages/guru/WaliKelasPage";
import SuperadminAcademicYear from "./pages/SuperadminAcademicYear";
import KenaikanKelas from "./pages/superadmin/KenaikanKelas";
import DetailKenaikanKelas from "./pages/superadmin/DetailKenaikanKelas";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/superadmin/pilih-kelas"
          element={
            <MainLayout>
              <PilihKelas />
            </MainLayout>
          }
        />

        <Route
          path="/import-pelanggaran"
          element={
            <MainLayout>
              <ImportPelanggaran />
            </MainLayout>
          }
        />

        <Route
          path="/import-prestasi"
          element={
            <MainLayout>
              <ImportPrestasi />
            </MainLayout>
          }
        />

        <Route
          path="/bk/penanganan"
          element={
            <MainLayout>
              <AdjustmentPoin />
            </MainLayout>
          }
        />

        <Route
          path="/bk/export-laporan"
          element={
            <MainLayout>
              <ExportLaporan />
            </MainLayout>
          }
        />

        <Route
          path="/bk/export-poin-siswa"
          element={
            <MainLayout>
              <ExportPoinSiswa />
            </MainLayout>
          }
        />

        <Route
          path="/walikelas/dashboard"
          element={
            <MainLayout>
              <DashboardWaliKelas />
            </MainLayout>
          }
        />

        <Route
          path="/walikelas/siswa/:nisn"
          element={
            <MainLayout>
              <DetailSiswaWK />
            </MainLayout>
          }
        />

        <Route
          path="/walikelas/export/laporan"
          element={
            <MainLayout>
              <ExportLaporanWK />
            </MainLayout>
          }
        />

        <Route
          path="/walikelas/export/poin-siswa"
          element={
            <MainLayout>
              <ExportPoinSiswaWK />
            </MainLayout>
          }
        />

        <Route
          path="/bk/classrooms/:classroomId/students"
          element={
            <MainLayout>
              <StudentList />
            </MainLayout>
          }
        />
        <Route
          path="/bk/students/:nisn/detail"
          element={
            <MainLayout>
              <StudentDetail />
            </MainLayout>
          }
        />
        <Route
          path="/superadmin/kelola-siswa/:kelasId"
          element={
            <MainLayout>
              <DaftarSiswa />
            </MainLayout>
          }
        />
        <Route
          path="/superadmin/kelola-pelanggaran"
          element={
            <MainLayout>
              <KelolaPelanggaran />
            </MainLayout>
          }
        />
        <Route
          path="/superadmin/kelola-prestasi"
          element={
            <MainLayout>
              <KelolaPrestasi />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kategori"
          element={
            <MainLayout>
              <Kategori />
            </MainLayout>
          }
        />

        <Route
          path="/siswa/dashboard"
          element={
            <MainLayout>
              <SiswaDashboard />
            </MainLayout>
          }
        />
        <Route
          path="/superadmin/detail-siswa/:id"
          element={
            <MainLayout>
              <DetailSiswa />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kelola-guru"
          element={
            <MainLayout>
              <KelolaGuru />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/detail-guru"
          element={
            <MainLayout>
              <DetailGuru />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kelola-kelas"
          element={
            <MainLayout>
              <KelolaKelas />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/detail-kelas"
          element={
            <MainLayout>
              <DetailKelas />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kelola-jurusan"
          element={
            <MainLayout>
              <KelolaJurusan />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kelola-angkatan"
          element={
            <MainLayout>
              <KelolaAngkatan />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/detail-angkatan"
          element={
            <MainLayout>
              <DetailAngkatan />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/tahun-ajaran"
          element={
            <MainLayout>
              <SuperadminAcademicYear />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kenaikan-kelas"
          element={
            <MainLayout>
              <KenaikanKelas />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/detail-kenaikan-kelas/:id"
          element={
            <MainLayout>
              <DetailKenaikanKelas />
            </MainLayout>
          }
        />

        <Route
          path="/reports"
          element={
            <MainLayout>
              <LaporanPelanggaran />
            </MainLayout>
          }
        />

        <Route
          path="/reports/detail/:reportId"
          element={
            <MainLayout>
              <DetailLaporan />
            </MainLayout>
          }
        />

        <Route
          path="/reports/add"
          element={
            <MainLayout>
              <TambahLaporan />
            </MainLayout>
          }
        />

        <Route
          path="/reports/edit/:reportId"
          element={
            <MainLayout>
              <EditLaporan />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/laporan-pelanggaran"
          element={
            <MainLayout>
              <LaporanPelanggaran />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/rekap-historis"
          element={
            <MainLayout>
              <RekapHistori />
            </MainLayout>
          }
        />

        <Route
          path="/import-siswa"
          element={
            <MainLayout>
              <ImportSiswa />
            </MainLayout>
          }
        />

        <Route
          path="/siswa/notifikasi"
          element={
            <MainLayout>
              <SiswaNotifikasi />
            </MainLayout>
          }
        />

        <Route
          path="/siswa/profile"
          element={
            <MainLayout>
              <SiswaProfile />
            </MainLayout>
          }
        />

        <Route
          path="/dashboard"
          element={
            <MainLayout>
              <Dashboard />
            </MainLayout>
          }
        />

        <Route
          path="/superadmin/kelola-prestasi"
          element={
            <MainLayout>
              <KelolaPrestasi />
            </MainLayout>
          }
        />

        <Route
          path="/bk/dashboard"
          element={
            <MainLayout>
              <DashboardBK />
            </MainLayout>
          }
        />

        <Route
          path="/bk/validasi-laporan"
          element={
            <MainLayout>
              <ValidasiLaporan />
            </MainLayout>
          }
        />

        <Route
          path="/bk/tambah-laporan"
          element={
            <MainLayout>
              <TambahLaporan />
            </MainLayout>
          }
        />

        {/* New BK Routes */}
        <Route
          path="/bk/laporan-siswa"
          element={
            <MainLayout>
              <LaporanPelanggaran />
            </MainLayout>
          }
        />

        <Route
          path="/bk/kelola-pelanggaran"
          element={
            <MainLayout>
              <KelolaPelanggaran />
            </MainLayout>
          }
        />

        <Route
          path="/bk/kelola-prestasi"
          element={
            <MainLayout>
              <KelolaPrestasi />
            </MainLayout>
          }
        />

        <Route
          path="/bk/kelola-kategori"
          element={
            <MainLayout>
              <Kategori />
            </MainLayout>
          }
        />

        <Route
          path="/bk/monitoring-siswa"
          element={
            <MainLayout>
              <MonitoringSiswa />
            </MainLayout>
          }
        />

        <Route
          path="/bk/siswa/:studentId"
          element={
            <MainLayout>
              <StudentDetail />
            </MainLayout>
          }
        />

        <Route
          path="/bk/manajemen-resiko"
          element={
            <MainLayout>
              <ManajemenResiko />
            </MainLayout>
          }
        />

        <Route
          path="/bk/automasi-surat-peringatan"
          element={
            <MainLayout>
              <AutomasiSuratPeringatanPage />
            </MainLayout>
          }
        />

        <Route
          path="/bk/konsultasi"
          element={
            <MainLayout>
              <KonsultasiBK />
            </MainLayout>
          }
        />

        <Route
          path="/guru/dashboard"
          element={
            <MainLayout>
              <DashboardGuru />
            </MainLayout>
          }
        />

        <Route
          path="/guru/reports"
          element={
            <MainLayout>
              <ReportsGuru />
            </MainLayout>
          }
        />

        <Route
          path="/guru/profile"
          element={
            <MainLayout>
              <ProfileGuru />
            </MainLayout>
          }
        />

        <Route
          path="/guru/jurusan"
          element={
            <MainLayout>
              <JurusanReports />
            </MainLayout>
          }
        />

        {/* Kajur Routes */}
        <Route
          path="/kajur"
          element={
            <MainLayout>
              <KepalaJurusanPage />
            </MainLayout>
          }
        />
        <Route
          path="/kajur/export-laporan"
          element={
            <MainLayout>
              <ExportLaporanKajur />
            </MainLayout>
          }
        />
        <Route
          path="/kajur/export-poin-siswa"
          element={
            <MainLayout>
              <ExportPoinSiswaKajur />
            </MainLayout>
          }
        />
        <Route
          path="/kajur/kelas/:classId/siswa"
          element={
            <MainLayout>
              <DaftarSiswaKelas />
            </MainLayout>
          }
        />
        <Route
          path="/kajur/siswa/:studentId"
          element={
            <MainLayout>
              <DetailSiswaKajur />
            </MainLayout>
          }
        />

        {/* Wali Kelas Routes */}
        <Route
          path="/walikelas"
          element={
            <MainLayout>
              <WaliKelasPage />
            </MainLayout>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
