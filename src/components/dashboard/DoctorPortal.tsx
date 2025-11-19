import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../../styles/tokens.css";
import "../../styles/dashboard.css";


import { getDoctorToken, clearDoctorToken, saveDoctorToken } from "../../lib/doctorAuthApi";
import DoctorLogin from "./DoctorLogin";
import { subscribeDoctorAuthChange } from "../../lib/doctorAuthEvents";
import DoctorDashboard from "./DoctorDashboard";

const STORAGE_KEY = "doctorToken";

const DoctorPortal: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Initial load
  useEffect(() => {
    setToken(getDoctorToken());
  }, []);

  // Subscribe to auth change events
  useEffect(() => {
    const unsub = subscribeDoctorAuthChange(({ token: newToken }) => {
      setToken(newToken);
      if (!newToken && location.pathname !== "/doctor") {
        navigate("/doctor", { replace: true });
      }
    });
    return unsub;
  }, [navigate, location.pathname]);

  // Periodic sync fallback
  useEffect(() => {
    const interval = setInterval(() => {
      const current = getDoctorToken();
      if (current !== token) {
        setToken(current);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [token]);

  function handleAuthenticated(newToken: string) {
    // Use API helper so auth event is dispatched
    saveDoctorToken(newToken);
    setToken(newToken);
  }

  function handleLogout() {
    clearDoctorToken(); // dispatches logout event
    navigate("/doctor", { replace: true });
  }

  return (
    <div className="min-h-screen">
      {!token ? (
        <div className="pt-24" data-test="login-wrapper">
          <DoctorLogin onAuthenticated={handleAuthenticated} />
        </div>
      ) : (
        <DoctorDashboard token={token} onLogout={handleLogout} />
      )}
    </div>
  );
};

export default DoctorPortal;