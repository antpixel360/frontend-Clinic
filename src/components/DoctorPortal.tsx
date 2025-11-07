import React, { useState } from "react";
import DoctorLogin from "../components/DoctorLogin";
import DoctorDashboard from "./doctor/DoctorDashboard";

const DoctorPortal: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  return (
    <div className="min-h-screen">
      {!token ? (
        <div className="pt-24">
          <DoctorLogin onAuthenticated={setToken} />
        </div>
      ) : (
        <DoctorDashboard token={token} onLogout={() => setToken(null)} />
      )}
    </div>
  );
};

export default DoctorPortal;