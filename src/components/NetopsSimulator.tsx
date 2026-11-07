"use client";

import { useState } from "react";
import { Shield, ShieldAlert, CheckCircle2, RotateCcw, Terminal, Network, AlertTriangle, ArrowRight } from "lucide-react";

interface Endpoint {
  id: string;
  ip: string;
  name: string;
  port: string;
  vlan: number;
  status: "healthy" | "compromised" | "quarantined";
  vulnerability?: string;
}

export function NetopsSimulator() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([
    { id: "ep1", ip: "192.168.10.12", name: "Finance-WS-01", port: "Gi0/1", vlan: 10, status: "healthy" },
    { id: "ep2", ip: "192.168.10.45", name: "Weighbridge-Scale-A", port: "Gi0/4", vlan: 20, status: "healthy" },
    { id: "ep3", ip: "192.168.10.87", name: "Warehouse-Ops-PC", port: "Gi0/14", vlan: 10, status: "healthy" },
    { id: "ep4", ip: "192.168.10.99", name: "Admin-Laptop-04", port: "Gi0/22", vlan: 10, status: "healthy" },
  ]);

  const [logs, setLogs] = useState<string[]>([
    "[INIT] Cisco Catalyst 2960 SSH connection pool established (Netmiko v4.3).",
    "[STATUS] VLAN 10 (Corporate) and VLAN 20 (Industrial) monitored.",
    "[IDLE] Ready for zero-touch incident response trigger.",
  ]);

  const [isProcessing, setIsProcessing] = useState(false);

  const simulateInfection = (targetId: string) => {
    setIsProcessing(true);
    setEndpoints((prev) =>
      prev.map((ep) =>
        ep.id === targetId
          ? { ...ep, status: "compromised", vulnerability: "WannaCry / SMBv1 (CVE-2017-0144)" }
          : ep
      )
    );

    setLogs((prev) => [
      `[ALERT] 🚨 IDS sensor flagged malicious outbound scan on 192.168.10.87!`,
      `[ANALYZE] Match: SMBv1 EternalBlue Exploit attempt on internal subnet.`,
      `[EXEC] Initiating automated zero-touch quarantine sequence...`,
      ...prev,
    ]);

    setTimeout(() => {
      setEndpoints((prev) =>
        prev.map((ep) =>
          ep.id === targetId ? { ...ep, status: "quarantined", vlan: 90 } : ep
        )
      );
      setLogs((prev) => [
        `[REST-API] Sophos XG Firewall: Isolation rule created for 192.168.10.87 (Drop all non-DNS).`,
        `[NETMIKO] Executing Cisco CLI: 'interface Gi0/14' -> 'switchport access vlan 90'`,
        `[SUCCESS] 🛡️ Host 192.168.10.87 successfully isolated to VLAN 90 in 480ms!`,
        ...prev,
      ]);
      setIsProcessing(false);
    }, 1200);
  };

  const resetAll = () => {
    setEndpoints([
      { id: "ep1", ip: "192.168.10.12", name: "Finance-WS-01", port: "Gi0/1", vlan: 10, status: "healthy" },
      { id: "ep2", ip: "192.168.10.45", name: "Weighbridge-Scale-A", port: "Gi0/4", vlan: 20, status: "healthy" },
      { id: "ep3", ip: "192.168.10.87", name: "Warehouse-Ops-PC", port: "Gi0/14", vlan: 10, status: "healthy" },
      { id: "ep4", ip: "192.168.10.99", name: "Admin-Laptop-04", port: "Gi0/22", vlan: 10, status: "healthy" },
    ]);
    setLogs([
      "[RESET] All switch ports restored to production VLANs (10/20).",
      "[NETMIKO] Netmiko restored interface Gi0/14 to VLAN 10.",
      "[SOPHOS] Isolation firewall filter deregistered.",
    ]);
  };

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-800/60 text-emerald-400">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              NETOPS: Zero-Touch VLAN 90 Quarantine Simulator
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Live Cisco Netmiko Orchestration + Sophos Firewall REST API Integration
            </p>
          </div>
        </div>

        <button
          onClick={resetAll}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Network State</span>
        </button>
      </div>

      {/* Grid of Endpoints */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        {endpoints.map((ep) => {
          const isQuarantined = ep.status === "quarantined";
          const isCompromised = ep.status === "compromised";

          return (
            <div
              key={ep.id}
              className={`p-4 rounded-xl border transition-all duration-300 relative ${
                isQuarantined
                  ? "bg-amber-950/30 border-amber-600/70 shadow-lg shadow-amber-900/20"
                  : isCompromised
                  ? "bg-red-950/40 border-red-500 animate-pulse"
                  : "bg-slate-950/60 border-slate-800/90 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-slate-400">{ep.port}</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    ep.vlan === 90
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                  }`}
                >
                  VLAN {ep.vlan}
                </span>
              </div>

              <div className="font-semibold text-sm text-white">{ep.name}</div>
              <div className="text-xs font-mono text-slate-400 mb-3">{ep.ip}</div>

              {isQuarantined ? (
                <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 font-semibold bg-amber-950/60 p-2 rounded-lg border border-amber-800/60">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>VLAN 90 ISOLATED</span>
                </div>
              ) : isCompromised ? (
                <div className="flex items-center gap-1.5 text-xs font-mono text-red-400 font-semibold bg-red-950/60 p-2 rounded-lg border border-red-800/60">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>MALWARE FLAGGED</span>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>NORMAL</span>
                  </span>

                  {ep.id === "ep3" && (
                    <button
                      onClick={() => simulateInfection(ep.id)}
                      disabled={isProcessing}
                      className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-md bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-700/60 transition-colors shadow-sm"
                    >
                      {isProcessing ? "Processing..." : "Simulate Infection"}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Terminal Output stream */}
      <div className="mt-4 rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs">
        <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800/80 mb-2">
          <span className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>NETOPS SSH & REST LOG (REAL-TIME STREAM)</span>
          </span>
          <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded">
            AUTOMATION ACTIVE
          </span>
        </div>

        <div className="space-y-1 max-h-36 overflow-y-auto text-slate-300">
          {logs.map((log, index) => {
            const isAlert = log.includes("[ALERT]") || log.includes("MALICIOUS");
            const isSuccess = log.includes("[SUCCESS]") || log.includes("ISOLATED");
            return (
              <div
                key={index}
                className={
                  isAlert
                    ? "text-red-400 font-bold"
                    : isSuccess
                    ? "text-emerald-300 font-semibold"
                    : "text-slate-400"
                }
              >
                {log}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
