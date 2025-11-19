import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import heroImg from "../assets/photo5.png";
import type { UpdateItem } from "./update/UpdatesBar";
import UpdatesBar from "./update/UpdatesBar";

const Home: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 40);

    const setHeaderVars = () => {
      const header =
        document.getElementById("site-header") ||
        document.querySelector("nav");
      const headerH = header
        ? Math.round(header.getBoundingClientRect().height)
        : 72;
      document.documentElement.style.setProperty(
        "--site-header-height",
        `${headerH}px`
      );
    };
    setHeaderVars();

    let to: number | undefined;
    const onResize = () => {
      window.clearTimeout(to);
      to = window.setTimeout(setHeaderVars, 100);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", setHeaderVars);

    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", setHeaderVars);
    };
  }, []);

  useEffect(() => {
    const st = location.state as { scrollTo?: string } | null;
    if (st?.scrollTo) {
      setTimeout(() => {
        const el = document.getElementById(st.scrollTo!);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
      history.replaceState({}, "", location.pathname + location.hash);
    }
  }, [location.key, location.pathname, location.hash]);

  const updates: UpdateItem[] = [
    {
      text:
        "FOR ADMISSION IN B.SC NURSING, PLEASE DIRECT YOUR APPLICATION TO PEERLESS HOSPITAL AND B.K ROY RESEARCH CENTRE",
      href: "#",
    },
    {
      text: "DETAILS OF UNCLAIMED DIVIDEND FOR FY 2023-24 - SECTION 124 (2)",
      href: "#",
    },
    { text: "NOTICE OF EGM", href: "#" },
  ];

  return (
    <>
      <main id="home" className="home-hero scroll-offset relative">
        <div className="hero-bg-lines" aria-hidden="true" />

        <div className="hero-inner">
          <div className="grid grid-cols-1 md:grid-cols-2 items-stretch equal-hero">
            {/* LEFT TEXT */}
            <div className="flex flex-col justify-center pr-0 md:pr-6">
              <p className="text-slate-500 text-sm mb-3">We are here for you</p>

              <h1
                className={[
                  "font-extrabold text-[#0f1724] leading-[1.02]",
                  "text-[2.4rem] md:text-[3rem] lg:text-[3.5rem]",
                  mounted ? "animate-text-in" : "",
                ].join(" ")}
              >
                What Makes Us
                <br /> Better, Makes You
                <br /> Better.
              </h1>

              <p
                className={[
                  "text-slate-600 max-w-[46ch] mt-4",
                  mounted ? "animate-fade-up delay-100" : "",
                ].join(" ")}
              >
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
                eu lacus ex. Class aptent taciti sociosqu ad litora torquent per
                conubia nostra.
              </p>

              <div
                className={[
                  "mt-6 flex items-center gap-3",
                  mounted ? "animate-fade-up delay-200" : "",
                ].join(" ")}
              >
                <button
                  className="btn-primary"
                  onClick={() => navigate("/clinical")}
                >
                  Make Appointment
                </button>

                <button className="btn-play" aria-label="Play">
                  ▶
                </button>
              </div>
            </div>

            {/* RIGHT VISUALS */}
            <div className="relative h-full">
              <div className="hero-circles-wrap">
                <div className="circle big-circle animate-circle-big"></div>
                <div className="circle small-circle animate-circle-small"></div>
              </div>

              <div className="hero-img-wrap">
                <img
                  src={heroImg}
                  alt="Doctor"
                  className={mounted ? "animate-hero-pop" : ""}
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Place ticker right AFTER the hero, with a tiny negative top margin so it "touches" */}
      <UpdatesBar items={updates} className="-mt-px" />
    </>
  );
};

export default Home;