import { ImageResponse } from "next/og";
import { getAllPublishedNotes, getNoteBySlug } from "@/lib/notes";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPublishedNotes().map((note) => ({ slug: note.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNoteBySlug(slug);

  const title = note?.title ?? "Engineering Notes";
  const category = note?.category ?? "Software & Systems";
  const summary =
    note?.summary ??
    "Architecture patterns, backend resilience, and security engineering notes.";
  const tags = (note?.tags ?? ["engineering", "systems"]).slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(52, 211, 153, 0.16), transparent 48%)",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "22px",
              color: "#34d399",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span>{category}</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "#111114",
              fontSize: "20px",
              color: "#a1a1aa",
            }}
          >
            Engineering Note
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "1000px",
          }}
        >
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "25px",
              lineHeight: 1.45,
              color: "#a1a1aa",
            }}
          >
            {summary.length > 165 ? `${summary.slice(0, 162)}...` : summary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "28px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.18)",
                background: "#111114",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                fontWeight: 700,
              }}
            >
              WK
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "24px", fontWeight: 600 }}>
                Walshwade K.
              </span>
              <span style={{ fontSize: "17px", color: "#8e8e98" }}>
                Software &amp; Systems Engineer
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            {tags.map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  backgroundColor: "#16161b",
                  fontSize: "18px",
                  color: "#d4d4d8",
                }}
              >
                {`#${tag}`}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
