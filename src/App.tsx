import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Locations from "./components/Locations";
import Clinical from "./components/Clinical";


const App = () => {
  return (
    <div className="bg-white text-gray-900">
      {/* Navbar stays fixed on top for all routes */}
      <Navbar />

      {/* Route-controlled content */}
      <Routes>
        {/* Home route: keep your single-page sections here (NO clinical section) */}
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
            </>
          }
        />

        {/* The ONLY separate page: Clinical */}
        <Route
          path="/clinical"
          element={
            <main className="min-h-screen pt-28 px-0">
              <Clinical />
            </main>
          }
        />
    
        
      </Routes>
    </div>
  );
};

export default App;