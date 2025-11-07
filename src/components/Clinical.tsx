import React from "react";
import "../styles/clinical.css";
import bannerImg from "../assets/clinical-banner.png"; // or .jpg
import AppointmentBooking from "./AppointmentBooking";

const Clinical: React.FC = () => {
  return (
    <>
      {/* Banner (kept responsive; supplies background via CSS var) */}
      <section
        className="clinical-banner"
        role="banner"
        aria-label="Clinical Consultation"
        style={
          {
            "--banner-url": `url(${bannerImg})`,
          } as React.CSSProperties
        }
      >
        <div className="clinical-banner__inner">
          <div className="clinical-banner__content">
            <h1 className="clinical-title">Clinical Consultation</h1>
            <p className="clinical-subtitle">
              In‑person appointments across multiple OPD locations. Prior booking recommended.
            </p>

            <div className="clinical-cta">
              <a className="btn-primary" href="#book">
                Book Now
              </a>
              <a className="btn-outline" href="#location">
                View Locations
              </a>
            </div>
          </div>
        </div>

        {/* Hide or keep based on your preference */}
        {/* <div className="clinical-banner__angle" aria-hidden="true" /> */}
      </section>

      {/* White appointment section like your screenshot */}
      <AppointmentBooking />
    </>
  );
};

export default Clinical;