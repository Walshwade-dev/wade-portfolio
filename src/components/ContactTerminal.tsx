"use client";

import { Download, Mail, Phone, MessageSquare, MapPin, ExternalLink } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Mode } from "./ModeToggle";

interface ContactTerminalProps {
  mode: Mode;
}

export function ContactTerminal({ mode }: ContactTerminalProps) {
  const sweCvUrl = "/cv/Walshwade_Chokwe_Kihohia_CV_Software_Engineer.pdf";
  const ictCvUrl = "/cv/Walshwade_Chokwe_Kihohia_CV_ICT_NetOps.pdf";

  return (
    <section id="contact-section" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800 p-8 sm:p-12 shadow-2xl backdrop-blur-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Direct Outreach */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/80 text-xs font-mono text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>DIRECT RECRUITER &amp; ENGINEERING OUTREACH</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Let&apos;s Build Reliable Systems &amp; <br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                Production-Grade Software
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Available for Software Engineering (Python/FastAPI, TypeScript/Next.js, PostgreSQL, FinTech/Daraja), Systems Architecture, and ICT Infrastructure / NetOps roles in Nairobi, Kenya and globally remote.
            </p>

            <div className="space-y-3 font-mono text-xs sm:text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Nairobi, Kenya (East Africa Time / UTC+3)</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href="mailto:chokwewalshwade@gmail.com" className="hover:text-cyan-400 transition-colors">
                  chokwewalshwade@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href="tel:+254115148000" className="hover:text-cyan-400 transition-colors">
                  +254 115 148 000
                </a>
              </div>
            </div>

            {/* Direct Contact Channels */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="https://wa.me/254115148000?text=Hello%20Walshwade,%20I%20reviewed%20your%20engineering%20portfolio%20and%20would%20like%20to%20connect."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp (+254 115 148 000)</span>
              </a>

              <a
                href="https://www.linkedin.com/in/walshwade-kihohia-6b704a235/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-700 hover:bg-blue-600 text-white shadow-lg shadow-blue-700/20 transition-all"
              >
                <LinkedinIcon className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>

              <a
                href="https://github.com/Walshwade-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            </div>
          </div>

          {/* Right Column: Real PDF CV Download Vault */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs font-mono space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="font-bold text-white text-sm">CV DOWNLOAD VAULT</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">
                  UPDATED DEC 2026
                </span>
              </div>

              {/* Variant A */}
              <div
                id="cv-variant-a"
                className={`p-4 rounded-xl bg-slate-900/80 border space-y-2 transition-colors ${
                  mode === "fullstack" ? "border-cyan-500/60" : "border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Variant A: Software &amp; Systems Engineer</span>
                  <span className="text-[10px] text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded">PDF • 2P</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Tailored for Backend/Full-Stack Python (FastAPI), TypeScript/Next.js, PostgreSQL, M-Pesa Daraja, and Applied AI roles.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={sweCvUrl}
                    download="Walshwade_Chokwe_Kihohia_CV_Software_Engineer.pdf"
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                  <a
                    href={sweCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    title="Preview Software Engineer CV"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Variant B */}
              <div
                id="cv-variant-b"
                className={`p-4 rounded-xl bg-slate-900/80 border space-y-2 transition-colors ${
                  mode === "network" ? "border-emerald-500/60" : "border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Variant B: ICT Infrastructure &amp; NetOps</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded">PDF • 2P</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Tailored for Network Engineer, ICT Officer, Cisco/Sophos Administrator, and Weighbridge Operations Support roles.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={ictCvUrl}
                    download="Walshwade_Chokwe_Kihohia_CV_ICT_NetOps.pdf"
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                  <a
                    href={ictCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    title="Preview ICT & NetOps CV"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
