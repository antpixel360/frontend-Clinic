import React from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Activity,
  Zap,
  Stethoscope,
  Syringe,
  Microscope,
  Moon,
  Clock,
  Pill,
  HeartPulse,
  Shield,
  Sparkles
} from "lucide-react";
import "../styles/services.css";

const services = [
  {
    title: "Comprehensive Neurology Consult",
    desc: "Full evaluation of brain, nerve & spine symptoms with personalized plans.",
    Icon: Brain,
  },
  {
    title: "Epilepsy & Seizure Care",
    desc: "Medication optimization, safety counseling, trigger mapping.",
    Icon: Zap,
  },
  {
    title: "Stroke Prevention & Recovery",
    desc: "Risk profiling, rehab alignment, spasticity management.",
    Icon: Activity,
  },
  {
    title: "Headache & Migraine Clinic",
    desc: "Preventive strategies, abortive therapy, lifestyle planning.",
    Icon: Moon,
  },
  {
    title: "Movement Disorders",
    desc: "Parkinson’s, tremor & gait disorders — advanced symptom control.",
    Icon: HeartPulse,
  },
  {
    title: "Neuropathy & Spine",
    desc: "Peripheral nerve & spine symptom relief with multi-modal approach.",
    Icon: Stethoscope,
  },
  {
    title: "Cognitive & Memory",
    desc: "Early screening, cognitive preservation strategies, family guidance.",
    Icon: Clock,
  },
  {
    title: "Neuro-infections",
    desc: "Targeted diagnostic pathways & vigilant follow-up care.",
    Icon: Syringe,
  },
];

const diagnostics = [
  {
    title: "EEG",
    desc: "Seizure, encephalopathy & cortical function evaluation.",
    Icon: Activity,
  },
  {
    title: "EMG / NCS",
    desc: "Nerve conduction & muscle activity diagnostics for neuropathy & myopathy.",
    Icon: Microscope,
  },
  {
    title: "Evoked Potentials",
    desc: "VEP / BAEP aiding visual & auditory pathway assessment.",
    Icon: Pill,
  },
];

const conditions = [
  "Epilepsy",
  "Stroke",
  "Migraine",
  "Parkinson’s",
  "Tremor",
  "Neuropathy",
  "Back/Neck Pain",
  "Dementia",
  "Multiple Sclerosis",
  "Neuro-infections",
  "Sleep Disorders",
  "Vertigo",
];

const featured = [
  {
    title: "Early Stroke Risk Profiling",
    desc: "Structured evaluation to lower the chance of first or recurrent stroke.",
    Icon: Shield,
    accent: "from-violet-600 to-fuchsia-500"
  },
  {
    title: "Precision Seizure Mapping",
    desc: "Pattern tracking & optimization of anti‑seizure regimens.",
    Icon: Sparkles,
    accent: "from-indigo-600 to-cyan-500"
  }
];

const Service: React.FC = () => {
  return (
    <main className="min-h-screen pt-28">
      {/* HERO */}
      <section className="neuro-hero neuro-hero--with-image">
        <div className="neuro-hero__overlay" />
        <div className="neuro-hero__energy" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-[2]">
          <nav className="text-xs sm:text-sm text-blue-200/80 mb-6">
            <Link to="/" className="hover:text-white/90">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-white/90">Neurology Services</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]">
            Neurology Services
          </h1>
          <p className="mt-5 max-w-2xl text-blue-100/90 leading-relaxed">
            Advanced care for brain, spine & peripheral nerve conditions. We combine clinical experience, data-driven insight and empathetic guidance to help you move, think and live better.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/clinical"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 text-white font-semibold shadow-md hover:shadow-xl hover:brightness-110 transition"
            >
              Book Appointment
            </Link>
            <a
              href="#service-list"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-white/10 text-white/90 hover:bg-white/15 border border-white/15 backdrop-blur-sm transition"
            >
              Explore Services ↓
            </a>
          </div>
        </div>
      </section>

      {/* FEATURED FOCUS */}
      <section className="py-10 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-6">Featured Focus</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {featured.map(f => (
              <div
                key={f.title}
                className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm group hover:shadow-lg transition"
              >
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-gradient-to-br ${f.accent} pointer-events-none`} />
                <div className="relative p-6 flex gap-4 items-start">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-600 text-white grid place-items-center shadow-md group-hover:scale-105 transition">
                    <f.Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-white transition">{f.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 group-hover:text-white/90 transition">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section id="service-list" className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="mb-10">
            <h2 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Core Clinical Services
            </h2>
            <p className="mt-2 text-slate-600 max-w-xl">
              Holistic evaluation & longitudinal guidance across major neurological domains.
            </p>
          </header>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map(({ title, desc, Icon }) => (
              <article
                key={title}
                className="service-card group rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-sm shadow-sm hover:shadow-xl hover:border-blue-400/60 transition relative overflow-hidden"
              >
                <div className="service-card__glow" aria-hidden="true" />
                <div className="p-5">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white grid place-items-center shadow-md group-hover:scale-105 transition">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900 group-hover:text-blue-700">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    to="/clinical"
                    className="inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Consult now →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* DIAGNOSTICS */}
      <section className="py-16 bg-slate-900 relative">
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none bg-[radial-gradient(circle_at_30%_40%,#3cb4ff,transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <header className="mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold text-white">
              Diagnostics We Coordinate
            </h2>
            <p className="mt-2 text-slate-300">
              Prompt scheduling, clear reporting and integrated clinical interpretation.
            </p>
          </header>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {diagnostics.map(({ title, desc, Icon }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-700 bg-slate-800/70 backdrop-blur-sm shadow-sm p-6 hover:border-cyan-400/50 hover:shadow-cyan-400/10 transition relative overflow-hidden"
              >
                <div className="absolute inset-0 opacity-0 hover:opacity-10 transition bg-gradient-to-br from-cyan-400 to-blue-600" />
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white grid place-items-center shadow">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-300">{desc}</p>
              </article>
            ))}
          </div>

          <p className="mt-6 text-sm text-slate-400">
            Advanced imaging (MRI / CT / MRA) facilitated via trusted partner centers when required.
          </p>
        </div>
      </section>

      {/* CONDITIONS */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="mb-6">
            <h2 className="text-2xl md:text-3xl font-semibold text-slate-900">
              Conditions We Treat
            </h2>
          </header>
          <div className="flex flex-wrap gap-2">
            {conditions.map(c => (
              <span
                key={c}
                className="inline-flex items-center px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-sm hover:bg-blue-50 hover:border-blue-300 transition"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="py-12 bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <h3 className="text-white text-xl font-semibold text-center md:text-left">
            Ready to take the next step towards better neurological health?
          </h3>
          <div className="flex gap-4">
            <Link
              to="/clinical"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold shadow-sm hover:shadow-md transition"
            >
              Book Appointment
            </Link>
            <a
              href="tel:+91-0000000000"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 text-white border border-white/25 hover:bg-white/15 transition font-semibold"
            >
              Call Clinic
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Service;