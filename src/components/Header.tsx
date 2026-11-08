"use client";

import { useEffect, useState } from "react";
import { Terminal, ShieldCheck, Download, MessageSquare, Clock } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { ModeToggle, Mode } from "./ModeToggle";

interface HeaderProps {
  mode: Mode;
  onModeChange: (newMode: Mode) => void;
}

export function Header({ mode, onModeChange }: HeaderProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "Africa/Nairobi",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80 transition-colors duration-500">
      {/* Top Telemetry Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-900/60">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            SYSTEM ONLINE
          </span>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline text-slate-400">
            HOST: <span className="text-cyan-400 font-semibold">Omarchy Linux 6.12 (Hyprland)</span>
          </span>
          <span className="hidden lg:inline text-slate-600">|</span>
          <span className="hidden lg:inline text-slate-400">
            KERNEL: <span className="text-purple-400 font-semibold">Arch Zen</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-slate-300">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>NAIROBI (EAT): {time || "22:20:00"}</span>
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:flex items-center gap-1 text-amber-400 font-semibold">
            <ShieldCheck className="w-3 h-3" />
            ENTERPRISE VERIFIED
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-mono font-bold text-cyan-400 text-lg">
              WC
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white">
                Walshwade Chokwe
              </span>
              <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60">
                WadeOS v2.6
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {mode === "fullstack"
                ? "Full-Stack Software Engineer & AI Systems Architect"
                : "ICT Technician & Network / Systems Infrastructure Engineer"}
            </p>
          </div>
        </div>

        {/* Center Toggle Switch */}
        <ModeToggle currentMode={mode} onModeChange={onModeChange} />

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Quick CV Download Dropdown / Buttons */}
          <a
            href={
              mode === "fullstack"
                ? "#cv-variant-a"
                : "#cv-variant-b"
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>CV ({mode === "fullstack" ? "Variant A: Software" : "Variant B: NetOps"})</span>
          </a>

          <a
            href="https://github.com/Walshwade-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
            title="GitHub Profile"
          >
            <GithubIcon className="w-4 h-4" />
          </a>

          <a
            href="https://www.linkedin.com/in/walshwade-kihohia-6b704a235/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-slate-900 hover:bg-blue-900/40 text-slate-300 hover:text-blue-400 border border-slate-800 transition-colors"
            title="LinkedIn Profile"
          >
            <LinkedinIcon className="w-4 h-4" />
          </a>

          <a
            href="https://wa.me/254115148000?text=Hi%20Walshwade,%20I%20reviewed%20your%20interactive%20Command%20Center%20portfolio!"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/50 transition-colors"
            title="Direct WhatsApp (+254115148000)"
          >
            <MessageSquare className="w-4 h-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
