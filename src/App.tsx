import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Locations from "./components/Locations";
import Clinical from "./components/Clinical";

import VideoConsult from "./components/videoconsult";
import DoctorPortal from "./components/dashboard/DoctorPortal";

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
              {/* You can add other sections here with matching IDs used by Navbar */}
              <section id="location" className="scroll-mt-28 pt-28">
                <Locations />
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
        <Route
          path="/videoconsult"
          element={
            <main className="min-h-screen pt-28 px-0">
              <VideoConsult />
            </main>
          }
        />
        <Route path="/doctor" element={<DoctorPortal />} />
        {/* Fallback to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;