import { ShieldCheck } from "lucide-react";
import { CAPABILITIES, CREDENTIAL_PILLS } from "@/data/profile";

const DOMAIN_ACCENTS = [
  "text-teal-300 border-teal-300/20",
  "text-cyan-300 border-cyan-300/20",
  "text-amber-300 border-amber-300/20",
  "text-indigo-300 border-indigo-300/20",
];

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-t border-sky-200/[0.12] py-14"
    >
      <div className="mb-8 space-y-2">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-indigo-300">
          03 · Capabilities
        </p>
        <h2
          id="capabilities-heading"
          className="text-2xl font-semibold tracking-tight text-slate-50"
        >
          Core Engineering Stack &amp; Disciplines
        </h2>
        <p className="max-w-[60ch] text-sm leading-relaxed text-slate-300 [text-wrap:pretty]">
          High-level technical breadth across application engineering, financial integrations, and resilient infrastructure. Detailed work history and certifications are shared via approved CV requests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CAPABILITIES.map((group, idx) => {
          const accent = DOMAIN_ACCENTS[idx % DOMAIN_ACCENTS.length];
          return (
            <div
              key={group.domain}
              className="rounded-2xl border border-sky-200/[0.12] bg-slate-900/60 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:border-sky-200/[0.22]"
            >
              <h3
                className={`font-mono text-xs font-semibold uppercase tracking-[0.1em] ${accent.split(" ")[0]}`}
              >
                {group.domain}
              </h3>
              <ul className="mt-3.5 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className={`rounded-md border bg-slate-800/75 px-2.5 py-1 font-mono text-[11px] text-slate-100 ${accent.split(" ")[1]}`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-sky-200/[0.12] bg-slate-900/55 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Credentials</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {CREDENTIAL_PILLS.map((pill) => (
              <span
                key={pill}
                className="glass-sheen rounded-full border border-sky-200/[0.16] px-3 py-1 font-mono text-[11px] text-slate-100"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
