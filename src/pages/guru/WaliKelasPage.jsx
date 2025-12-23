import { useState } from "react";
import DashboardWaliKelas from "./walikelas/dashboardWK";

const WaliKelasPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <DashboardWaliKelas />
    </div>
  );
};

export default WaliKelasPage;
