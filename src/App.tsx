import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Locations from "./components/Locations";
import Clinical from "./components/Clinical";
import DoctorPortal from "./components/dashboard/DoctorPortal";
import Services from "./components/Service";
import About from "./components/About";
import AnalyticsPage from "./components/AnalyticPage";

// Smooth scroll manager: handles state-based section scrolling on home, and scroll-to-top elsewhere
function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    // If we're on the home page and a section id was provided via navigation state, smooth scroll to it.
    if (location.pathname === "/") {
      const id = (location.state as any)?.scrollTo as string | undefined;
      if (id) {
        // Allow content to render before scrolling
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 0);
      }
    } else {
      // On other routes, ensure we start at the top
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
    // Note: we intentionally listen to pathname only; state may be same object between renders
  }, [location.pathname]);

  return null;
}

const App = () => {
  return (
    <div className="bg-white text-gray-900">
      <Navbar />
      <ScrollManager />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <section id="home">
                <Home />
              </section>
           
                <section id="location" className="scroll-mt-28 pt-28">
                <Locations />
               
              </section>
                  <section id="about" className="scroll-mt-28 pt-28">
                <About />
               
              </section>
            
            </>
          }
        />
        <Route
          path="/clinical"
          element={
            <main className="min-h-screen pt-28 px-0">
              <Clinical />
            </main>
          }
        />
    
        <Route path="/doctor" element={<DoctorPortal />} />
        {/* Fallback to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/services" element={<Services />} />
        <Route path="/doctor/analytics" element={<AnalyticsPage />} />
      </Routes>
    </div>
  );
};

export default App;