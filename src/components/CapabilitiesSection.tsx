import { ShieldCheck } from "lucide-react";
import { CAPABILITIES, CREDENTIAL_PILLS } from "@/data/profile";

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-t border-white/[0.07] py-14"
    >
      <div className="mb-8 space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
          03 · Capabilities
        </p>
        <h2
          id="capabilities-heading"
          className="text-2xl font-semibold tracking-tight text-zinc-100"
        >
          Core Engineering Stack &amp; Disciplines
        </h2>
        <p className="max-w-[60ch] text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
          High-level technical breadth across application engineering, financial integrations, and resilient infrastructure. Detailed work history and certifications are shared via approved CV requests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CAPABILITIES.map((group) => (
          <div
            key={group.domain}
            className="rounded-2xl border border-white/[0.07] bg-[#111114]/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          >
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200">
              {group.domain}
            </h3>
            <ul className="mt-3.5 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-white/[0.07] bg-[#16161b] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-white/[0.07] bg-[#0c0c0f] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Credentials</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {CREDENTIAL_PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-full border border-white/[0.08] bg-[#111114] px-3 py-1 font-mono text-[11px] text-zinc-200"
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
