"use client";

import { Download, Mail, Phone, MessageSquare, Send, CheckCircle2, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Mode } from "./ModeToggle";

interface ContactTerminalProps {
  mode: Mode;
}

export function ContactTerminal({ mode }: ContactTerminalProps) {
  return (
    <section id="contact-section" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800 p-8 sm:p-12 shadow-2xl backdrop-blur-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Direct Outreach */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/80 text-xs font-mono text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>DIRECT EXECUTIVE & ENGINEERING OUTREACH</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Let&apos;s Build Resilient Systems & <br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                High-Impact Production Platforms
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Available for Full-Stack AI Engineering roles, Systems Architecture contracts, or Enterprise ICT / Network Infrastructure leadership in Nairobi, Kenya and globally remote.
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

            {/* Quick 1-Click Messaging Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="https://wa.me/254115148000?text=Hello%20Walshwade,%20I%20am%20interested%20in%20discussing%20an%20engineering%20opportunity."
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
                <span>LinkedIn Message</span>
              </a>

              <a
                href="https://github.com/Walshwade-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub Profile</span>
              </a>
            </div>
          </div>

          {/* Right Column: Master CV Variants Vault */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs font-mono space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="font-bold text-white text-sm">MASTER CV DOWNLOAD VAULT</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded">
                  UPDATED NOV 2026
                </span>
              </div>

              {/* Variant A */}
              <div id="cv-variant-a" className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Variant A: Full-Stack & AI Systems</span>
                  <span className="text-[10px] text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded">PDF</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Tailored for Software Engineer, AI Systems Architect, and Full-Stack Python/Next.js roles.
                </p>
                <a
                  href="#download-cv-a"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("CV Variant A (Full-Stack & AI Systems) ready! Link integrated in Documents/Obsidian Vault/03_CAREER_CV_LINKEDIN_GITHUB_BLUEPRINT.md");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-semibold transition-colors mt-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Software Engineer CV</span>
                </a>
              </div>

              {/* Variant B */}
              <div id="cv-variant-b" className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Variant B: ICT Infrastructure & NetOps</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded">PDF</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Tailored for Network Engineer, ICT Officer, Cisco/Sophos Administrator, and Systems Support roles.
                </p>
                <a
                  href="#download-cv-b"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("CV Variant B (ICT Infrastructure & NetOps) ready! Link integrated in Documents/Obsidian Vault/03_CAREER_CV_LINKEDIN_GITHUB_BLUEPRINT.md");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold transition-colors mt-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ICT & NetOps CV</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
