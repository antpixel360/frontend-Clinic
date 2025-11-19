import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  CalendarCheck,
  ShieldCheck,
  ArrowUpRight,
  Home as HomeIcon,
  Info,
  Phone,
  Stethoscope,
  MapPin,
  BookOpen
} from "lucide-react";
import logo from "../assets/santosh.png";
import { isDoctorLoggedIn, clearDoctorToken } from "../lib/doctorAuthApi";

/* -------------------- Static Config -------------------- */
const NAV_LINKS: { label: string; id: string }[] = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Where to Consult", id: "location" },
  { label: "Research", id: "research" },
  { label: "Contact", id: "contact" }
];

const Navbar: React.FC = () => {
  const [showOdia, setShowOdia] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  /* Scroll shrink */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Language toggle */
  useEffect(() => {
    const interval = setInterval(() => setShowOdia(p => !p), 4000);
    return () => clearInterval(interval);
  }, []);

  /* Lock scroll when mobile menu open */
  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const scrollToId = useCallback(
    (id: string) => {
      setMenuOpen(false);
      if (location.pathname === "/") {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        window.location.hash = id;
      } else {
        navigate("/", { state: { scrollTo: id } });
      }
    },
    [location.pathname, navigate]
  );

  const handleNavClick = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  const isActive = (id: string) =>
    location.pathname === "/" && location.hash === `#${id}`;

  const normalizeHref = (id: string) => `#${id}`;

  const toggleMenu = () => setMenuOpen(v => !v);

  const handleDoctorClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (isDoctorLoggedIn()) {
      clearDoctorToken();
      navigate("/doctor", { replace: true });
    } else {
      navigate("/doctor");
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-md bg-blue-950/95 shadow-lg" : "bg-blue-950"
      }`}
      aria-label="Primary navigation"
    >
      {/* RESTORED: original symmetric padding */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[64px] transition-all duration-300">
          {/* Brand */}
          <button
            onClick={() => scrollToId("home")}
            // RESTORED: removed negative left margin
            className="group flex items-center gap-3 focus:outline-none"
            aria-label="Go to home"
            type="button"
          >
            <div
              className={`relative rounded-full overflow-hidden border border-blue-800 bg-blue-900 flex items-center justify-center transition-transform ${
                scrolled ? "w-14 h-14" : "w-16 h-16"
              } group-hover:scale-105`}
            >
              <img
                src={logo}
                alt="Clinic Logo"
                className="object-cover w-full h-full select-none pointer-events-none"
                draggable="false"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">
                {showOdia ? "ଜୟପ୍ରକାଶ" : "Jayaprakash"}
              </span>
              {/* Tagline removed previously */}
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map(link => (
              <a
                key={link.id}
                href={normalizeHref(link.id)}
                onClick={handleNavClick(link.id)}
                className={`relative text-sm font-semibold tracking-wide transition-colors ${
                  isActive(link.id)
                    ? "text-white"
                    : "text-blue-200 hover:text-white"
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 bottom-[-6px] h-[2px] w-full rounded-full transition-transform origin-left ${
                    isActive(link.id)
                      ? "bg-gradient-to-r from-sky-400 to-cyan-400 scale-x-100"
                      : "bg-sky-400/50 scale-x-0"
                  }`}
                />
              </a>
            ))}

            {/* Book Appointment (single button with arrow, as requested) */}
            <Link
              to="/clinical"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 text-white text-[13px] font-semibold shadow-md hover:shadow-lg focus:outline-none focus-visible:ring-2 ring-white/40 transition leading-none"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Appointment</span>
              <ArrowUpRight className="w-4 h-4 opacity-95" />
            </Link>

            {/* Doctor Portal (unchanged) */}
            <button
              onClick={handleDoctorClick}
              data-test="doctor-portal-btn"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-sky-400/60 text-sky-300 hover:text-white hover:bg-sky-500/10 focus:outline-none focus-visible:ring-2 ring-white/30 transition text-[13px] font-semibold leading-none"
              aria-label="Doctor portal"
              type="button"
            >
              <ShieldCheck className="w-4 h-4" />
              {isDoctorLoggedIn() ? "Doctor (Logout)" : "Doctor"}
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={toggleMenu}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="p-2 rounded-md text-blue-50 hover:bg-blue-800/60 focus:outline-none focus-visible:ring-2 ring-white/40 transition relative"
              type="button"
            >
              <Menu
                className={`w-7 h-7 transition-transform duration-300 ${
                  menuOpen ? "scale-0 rotate-90" : "scale-100"
                }`}
              />
              <X
                className={`w-7 h-7 absolute top-2 left-2 transition-transform duration-300 ${
                  menuOpen ? "scale-100 rotate-0" : "scale-0 -rotate-90"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Side Panel */}
      <div
        className={`fixed inset-y-0 left-0 w-[270px] bg-blue-950 shadow-xl transform transition-transform duration-300 z-40 flex flex-col ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Logo"
              className="w-12 h-12 rounded-full border border-blue-800 object-cover"
            />
            <span className="font-bold text-sm">
              {showOdia ? "ଜୟପ୍ରକାଶ" : "Jayaprakash"}
            </span>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="p-2 rounded-md text-blue-50 hover:bg-blue-800/60 focus:outline-none focus-visible:ring-2 ring-white/40 transition"
            type="button"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_LINKS.map(l => (
            <a
              key={l.id}
              href={normalizeHref(l.id)}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(l.id)(e);
                setMenuOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-blue-100 hover:text-white hover:bg-blue-800/50 transition"
            >
              {l.id === "home" && <HomeIcon className="w-5 h-5" />}
              {l.id === "about" && <Info className="w-5 h-5" />}
              {l.id === "services" && <Stethoscope className="w-5 h-5" />}
              {l.id === "consult" && <MapPin className="w-5 h-5" />}
              {l.id === "research" && <BookOpen className="w-5 h-5" />}
              {l.id === "contact" && <Phone className="w-5 h-5" />}
              <span>{l.label}</span>
            </a>
          ))}

          <Link
            to="/clinical"
            onClick={() => setMenuOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-white bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 shadow-md text-sm font-semibold leading-none"
          >
            <CalendarCheck className="w-4 h-4" />
            Book Appointment
            <ArrowUpRight className="w-4 h-4 opacity-95" />
          </Link>

          <button
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              if (isDoctorLoggedIn()) {
                clearDoctorToken();
                navigate("/doctor", { replace: true });
              } else {
                navigate("/doctor");
              }
            }}
            className="mt-3 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-sky-400/60 text-sky-300 hover:text-white hover:bg-sky-500/10 transition text-sm font-semibold leading-none"
            aria-label="Doctor portal"
            type="button"
            data-test="doctor-portal-btn-mobile"
          >
            <ShieldCheck className="w-4 h-4" />
            {isDoctorLoggedIn() ? "Doctor (Logout)" : "Doctor"}
          </button>
        </nav>

        <div className="px-5 py-4 text-[0.65rem] text-blue-300 border-t border-blue-800/40">
          © {new Date().getFullYear()} Jayaprakash Clinic. All rights reserved.
        </div>
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </nav>
  );
};

export default Navbar;