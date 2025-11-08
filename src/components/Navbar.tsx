import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  CalendarCheck,
  ChevronDown,
  ShieldCheck,
  Home as HomeIcon,
  Info,
  Phone,
  Stethoscope,
  MapPin,
  BookOpen,
  Video
} from "lucide-react";
import logo from "../assets/santosh.png";
import { isDoctorLoggedIn, clearDoctorToken } from "../lib/doctorAuthApi";

/* -------------------- Static Config -------------------- */
const NAV_LINKS: { label: string; id: string }[] = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Where to Consult", id: "consult" },
  { label: "Research", id: "research" },
  { label: "Contact", id: "contact" }
];

const TAGLINE =
  "Where every patient matters — backed by 11 years of clinical excellence.";
const TYPING_SPEED_MS = 45;

const Navbar: React.FC = () => {
  /* -------------------- State -------------------- */
  const [showOdia, setShowOdia] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [mobileBookOpen, setMobileBookOpen] = useState(false);

  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  /* -------------------- Scroll shrink effect -------------------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* -------------------- Language toggle -------------------- */
  useEffect(() => {
    const interval = setInterval(() => setShowOdia(prev => !prev), 4000);
    return () => clearInterval(interval);
  }, []);

  /* -------------------- Typing effect for tagline -------------------- */
  useEffect(() => {
    let i = 0;
    setTypedText("");
    setIsTyping(true);
    const run = setInterval(() => {
      if (i < TAGLINE.length) {
        setTypedText(prev => prev + TAGLINE.charAt(i));
        i++;
      } else {
        clearInterval(run);
        setIsTyping(false);
      }
    }, TYPING_SPEED_MS);
    return () => clearInterval(run);
  }, []);

  /* -------------------- Outside click + ESC for dropdown -------------------- */
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        bookOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setBookOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBookOpen(false);
        setMenuOpen(false);
        setMobileBookOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [bookOpen]);

  /* -------------------- Lock body scroll when mobile menu open -------------------- */
  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  /* -------------------- Helpers -------------------- */
  const scrollToId = useCallback(
    (id: string) => {
      setBookOpen(false);
      setMenuOpen(false);
      setMobileBookOpen(false);
      if (location.pathname === "/") {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        window.location.hash = id; // fallback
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

  const toggleBook = () => setBookOpen(v => !v);
  const toggleMenu = () => setMenuOpen(v => !v);

  /* -------------------- Doctor portal click -------------------- */
  const handleDoctorClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    setBookOpen(false);
    setMobileBookOpen(false);

    if (isDoctorLoggedIn()) {
      console.log("[Navbar] Logout via Doctor button");
      clearDoctorToken();
      navigate("/doctor", { replace: true });
    } else {
      console.log("[Navbar] Go to doctor portal login");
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex items-center justify-between min-h-[64px] transition-all duration-300">
          {/* Brand */}
          <button
            onClick={() => scrollToId("home")}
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
              <span className="text-[0.63rem] sm:text-xs text-blue-300 font-medium min-h-[14px] mt-1 relative">
                {typedText}
                {isTyping && (
                  <span className="animate-pulse ml-0.5 text-blue-200">
                    |
                  </span>
                )}
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-7">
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
                      : "bg-sky-400/50 scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            ))}

            {/* Book Consultation Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={toggleBook}
                aria-haspopup="true"
                aria-expanded={bookOpen}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 text-white text-sm font-semibold shadow-md hover:shadow-lg focus:outline-none focus-visible:ring-2 ring-white/40 transition"
                type="button"
              >
                <CalendarCheck className="w-5 h-5" />
                <span>Book Consultation</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    bookOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                role="menu"
                className={`absolute right-0 mt-3 w-72 rounded-2xl bg-white text-slate-800 shadow-xl ring-1 ring-slate-200/60 transition-all duration-200 origin-top-right ${
                  bookOpen
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <div className="py-2">
                  <Link
                    to="/clinical"
                    role="menuitem"
                    onClick={() => setBookOpen(false)}
                    className="flex gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <Stethoscope className="w-5 h-5 text-blue-600" />
                    <div className="flex flex-col">
                      <span className="font-medium group-hover:text-blue-700">
                        Clinical
                      </span>
                      <span className="text-xs text-slate-500">
                        In-person appointment
                      </span>
                    </div>
                  </Link>

                  <Link
                    to="/videoconsult"
                    role="menuitem"
                    onClick={() => setBookOpen(false)}
                    className="flex gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition group"
                  >
                    <Video className="w-5 h-5 text-emerald-600" />
                    <div className="flex flex-col">
                      <span className="font-medium group-hover:text-emerald-700">
                        Video Consultation
                      </span>
                      <span className="text-xs text-slate-500">
                        Secure online session
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Doctor Portal Button */}
            <button
              onClick={handleDoctorClick}
              data-test="doctor-portal-btn"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sky-400/60 text-sky-300 hover:text-white hover:bg-sky-500/10 focus:outline-none focus-visible:ring-2 ring-white/30 transition text-sm font-semibold"
              aria-label="Doctor portal"
              type="button"
            >
              <ShieldCheck className="w-5 h-5" />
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
            onClick={toggleMenu}
            aria-label="Close menu"
            className="p-2 rounded-md text-blue-50 hover:bg-blue-800/60 focus:outline-none focus-visible:ring-2 ring-white/40 transition"
            type="button"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-5 pb-4 border-b border-blue-800/40 text-[0.65rem] text-blue-300">
          {TAGLINE}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_LINKS.map(l => (
            <a
              key={l.id}
              href={normalizeHref(l.id)}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(l.id)(e);
                toggleMenu();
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

          {/* Mobile Book Consultation Accordion */}
          <div className="mt-2">
            <button
              onClick={() => setMobileBookOpen(v => !v)}
              aria-expanded={mobileBookOpen}
              className="flex items-center justify-between w-full px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 shadow-md text-sm"
              type="button"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5" />
                Book Consultation
              </span>
              <ChevronDown
                className={`w-5 h-5 transition-transform ${
                  mobileBookOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ${
                mobileBookOpen
                  ? "grid-rows-[1fr] opacity-100 mt-2"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden space-y-1">
                <Link
                  to="/clinical"
                  onClick={() => {
                    setMenuOpen(false);
                    setMobileBookOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:text-white hover:bg-blue-800/50 transition text-sm"
                >
                  <Stethoscope className="w-5 h-5" />
                  Clinical
                </Link>
                <Link
                  to="/videoconsult"
                  onClick={() => {
                    setMenuOpen(false);
                    setMobileBookOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:text-white hover:bg-blue-800/50 transition text-sm"
                >
                  <Video className="w-5 h-5" />
                  Video Consultation
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile Doctor Portal Button */}
          <button
            onClick={(e) => {
              handleDoctorClick(e);
              toggleMenu();
            }}
            className="mt-3 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-sky-400/60 text-sky-300 hover:text-white hover:bg-sky-500/10 transition text-sm font-semibold"
            aria-label="Doctor portal"
            type="button"
            data-test="doctor-portal-btn-mobile"
          >
            <ShieldCheck className="w-5 h-5" />
            {isDoctorLoggedIn() ? "Doctor (Logout)" : "Doctor"}
          </button>
        </nav>

        <div className="px-5 py-4 text-[0.65rem] text-blue-300 border-t border-blue-800/40">
          © {new Date().getFullYear()} Jayaprakash Clinic. All rights reserved.
        </div>
      </div>

      {/* Mobile Overlay */}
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