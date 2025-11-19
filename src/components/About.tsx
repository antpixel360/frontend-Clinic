import React from "react";
import { Link } from "react-router-dom";
import "../styles/about.css";
import Footer from "./Footer";

const About: React.FC = () => {
  return (
    <main className="min-h-screen pt-28 bg-white text-slate-900">
      {/* HERO */}
      <section className="about-hero border-b border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-[1]">
          <nav className="text-xs sm:text-sm text-slate-500">
            <Link to="/" className="hover:text-slate-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-slate-700">About</span>
          </nav>

          <div className="mt-3 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                About Prof. Dr. Santosh Kumar Dash
              </h1>
              <p className="mt-3 text-slate-600 max-w-3xl">
                MBBS, MD, DM (Neurology), Gold Medalist
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="chip chip--blue">
                  Professor &amp; Head, Department of Neurology
                </span>
                <span className="chip chip--cyan">
                  Kalinga Institute of Medical Sciences (KIMS), Bhubaneswar
                </span>
              </div>
            </div>

            {/* Hero CTAs */}
            <div className="flex items-center gap-3">
              <Link
                to="/clinical"
                className="btn-primary"
              >
                Book Appointment
              </Link>
              <a
                href="#education"
                className="btn-soft"
              >
                View Credentials
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* MAIN CONTENT */}
          <article className="lg:col-span-8">
            <p className="text-slate-700 leading-relaxed">
              Prof. Dr. Santosh Kumar Dash is a highly acclaimed neurologist and currently serves as Professor and Head of the Department of Neurology at Kalinga Institute of Medical Sciences (KIMS), Bhubaneswar. A Gold Medalist in MBBS, he pursued his MD in Internal Medicine from Pt. B.D. Sharma PGIMS, Rohtak, and went on to complete his DM in Neurology from the prestigious NIMHANS, Bangalore, where he was recognized as the Best Outgoing Resident. With a wealth of clinical experience and a strong academic foundation, Prof. Dr. Dash has authored numerous research publications in leading international journals. He is also an active member of several esteemed neurological associations, reflecting his commitment to advancing neurological care and education.
            </p>

            {/* Education – premium timeline */}
            <div id="education" className="mt-12">
              <h2 className="section-title">Professional Education</h2>

              <ol className="timeline mt-6">
                <li className="timeline__item">
                  <div className="timeline__dot timeline__dot--blue" />
                  <div className="timeline__body">
                    <p className="font-semibold text-slate-900">
                      DM in Neurology – NIMHANS, Bangalore (2017)
                    </p>
                    <p className="text-sm text-slate-600">
                      Best Outgoing Resident (2014–2017)
                    </p>
                  </div>
                </li>

                <li className="timeline__item">
                  <div className="timeline__dot timeline__dot--blue" />
                  <div className="timeline__body">
                    <p className="font-semibold text-slate-900">
                      MD in Internal Medicine – Pt. B.D. Sharma PGIMS, Rohtak (2013)
                    </p>
                  </div>
                </li>

                <li className="timeline__item">
                  <div className="timeline__dot timeline__dot--blue" />
                  <div className="timeline__body">
                    <p className="font-semibold text-slate-900">
                      MBBS – MKCG Medical College, Berhampur University (2008)
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Achievements – check list grid */}
            <div className="mt-12">
              <h2 className="section-title">Professional Achievements</h2>
              <ul className="mt-6 grid sm:grid-cols-2 gap-3">
                {[
                  "Best Outgoing Resident at NIMHANS (2014–17)",
                  "Gold Medalist in MBBS",
                  "Multiple research publications in international journals",
                  "Member of prestigious neurological associations",
                ].map((it) => (
                  <li key={it} className="checkline">
                    <span className="checkline__icon" aria-hidden>✓</span>
                    <span className="text-slate-700">{it}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Memberships */}
            <div className="mt-12">
              <h2 className="section-title">Professional Memberships & Affiliations</h2>
              <p className="mt-3 text-slate-700">
                Prof. Dr. Santosh Kumar Dash is actively involved in various prestigious neurological associations, reflecting his commitment to academic excellence and professional collaboration:
              </p>
              <ul className="mt-5 grid gap-3">
                {[
                  "Life Member – Indian Academy of Neurology (IAN)",
                  "Life Member – Neurology Association of Odisha (NAO)",
                  "Executive Member – Neurology Association of Odisha (NAO)",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-600" />
                    <p className="text-slate-700">{t}</p>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* SIDEBAR */}
          <aside className="lg:col-span-4">
            <div className="about-card sticky top-28">
              <h3 className="text-lg font-semibold text-slate-900">Quick Info</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="about-row">
                  <dt className="about-term">Current Role</dt>
                  <dd className="about-desc">Professor &amp; HOD, Neurology</dd>
                </div>
                <div className="about-row">
                  <dt className="about-term">Institution</dt>
                  <dd className="about-desc">KIMS, Bhubaneswar</dd>
                </div>
                <div className="about-row">
                  <dt className="about-term">Speciality</dt>
                  <dd className="about-desc">Neurology</dd>
                </div>
              </dl>

              <div className="mt-6 flex gap-2">
                <Link to="/clinical" className="btn-primary w-full">
                  Book an Appointment
                </Link>
              </div>
            </div>

            <div className="about-card mt-6">
              <h4 className="text-base font-semibold text-slate-900">Areas of Interest</h4>
              <ul className="mt-3 flex flex-wrap gap-2 text-sm">
                {[
                  "Epilepsy",
                  "Stroke",
                  "Headache & Migraine",
                  "Movement Disorders",
                  "Neuropathy",
                  "Cognitive Neurology",
                ].map((t) => (
                  <li key={t} className="chip chip--outline">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
      <Footer/>
    </main>
  );
};

export default About;