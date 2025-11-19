import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/footer.css";

type QuickLink = { label: string; to: string };

interface SiteFooterProps {
  brandName?: string;
  brandSubtitle?: string;
  brandSecondLine?: string;
  logoSrc?: string;           // optional logo url
  quickLinks?: QuickLink[];
  phoneDisplay?: string;      // "+91 81477 19502"
  phoneHref?: string;         // "tel:+918147719502"
  email?: string;             // "name@example.com"
  emailHref?: string;         // "mailto:name@example.com"
  whatsappHref?: string;      // "https://wa.me/91XXXXXXXXXX"
}

const defaultLinks: QuickLink[] = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Where to consult", to: "/consult" },
  { label: "Research", to: "/research" },
  { label: "Contact", to: "/contact" },
];

export const Footer: React.FC<SiteFooterProps> = ({
  brandName = "Prof. Dr. Santosh Kumar Dash",
  brandSubtitle = "Professor & Head of Department of Neurology",
  brandSecondLine = "Kalinga Institute of Medical Sciences (KIMS)",
  logoSrc,
  quickLinks = defaultLinks,
  phoneDisplay = "+91 81477 19502",
  phoneHref = "tel:+918147719502",
  email = "santoshdash8382@gmail.com",
  emailHref = "mailto:santoshdash8382@gmail.com",
  whatsappHref = "https://wa.me/918147719502",
}) => {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const year = new Date().getFullYear();

  return (
    <>
      <footer className="site-footer">
        {/* angled light accent */}
        <div className="site-footer__bgAccent" aria-hidden />

        <div className="site-footer__container">
          {/* Brand */}
          <div className="site-footer__brand">
            <div className="brand-row">
              <div className="brand-logo">
                {logoSrc ? (
                  <img src={logoSrc} alt="" className="brand-logo__img" />
                ) : (
                  <div className="brand-logo__placeholder">SKD</div>
                )}
              </div>
              <div>
                <h3 className="brand-title">{brandName}</h3>
                <p className="brand-sub">{brandSubtitle}</p>
                <p className="brand-sub brand-sub--muted">{brandSecondLine}</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="site-footer__links">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-list">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="footer-link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="site-footer__contact">
            <h4 className="footer-heading">Contact Info</h4>
            <ul className="contact-list">
              <li className="contact-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="contact-icon" aria-hidden>
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.97.35 1.92.66 2.84a2 2 0 0 1-.45 2.11L8.09 10.9a16 16 0 0 0 6 6l2.23-1.23a2 2 0 0 1 2.11.45c.92.31 1.87.53 2.84.66A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.6"/>
                </svg>
                <a href={phoneHref} className="footer-link footer-link--emph">{phoneDisplay}</a>
              </li>
              <li className="contact-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="contact-icon" aria-hidden>
                  <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="m22 6-10 7L2 6" stroke="currentColor" strokeWidth="1.6"/>
                </svg>
                <a href={emailHref} className="footer-link">{email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="copyright">
            © {year} Prof. Dr. Santosh Kumar Dash. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating actions */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`float-top ${showTop ? "is-visible" : ""}`}
        aria-label="Back to top"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M12 19V5m0 0l-7 7m7-7l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="float-wa"
          aria-label="Chat on WhatsApp"
        >
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden>
            <path d="M19.11 17.21c-.28-.14-1.62-.8-1.88-.89-.25-.09-.43-.14-.61.14-.18.28-.7.88-.86 1.06-.16.18-.32.2-.6.07-.28-.14-1.16-.43-2.2-1.35-.81-.72-1.35-1.6-1.51-1.88-.16-.28-.02-.43.12-.57.12-.12.28-.32.41-.48.14-.16.18-.28.28-.46.09-.18.05-.34-.02-.48-.07-.14-.61-1.49-.83-2.04-.22-.53-.45-.46-.61-.46h-.52c-.18 0-.48.07-.73.34-.25.28-.95.93-.95 2.27 0 1.35.98 2.66 1.11 2.85.14.18 1.93 2.95 4.68 4.13.65.28 1.16.45 1.56.58.66.21 1.26.18 1.73.11.53-.08 1.62-.66 1.85-1.28.23-.63.23-1.17.16-1.28-.07-.11-.26-.18-.54-.32z" fill="currentColor"/>
            <path d="M26.7 5.3A11.96 11.96 0 0 0 5.3 26.7L4 30l3.4-1.3A11.96 11.96 0 0 0 26.7 5.3zM16 26a10 10 0 1 1 0-20 10 10 0 0 1 0 20z" fill="currentColor"/>
          </svg>
        </a>
      )}
    </>
  );
};

export default Footer;