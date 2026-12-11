import { ImageResponse } from "next/og";
import { fmtDuration } from "@/lib/format";
import { buildDetail } from "@/lib/metrics";
import { sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";

export const alt =
  "FirstTest — the hallway usability test, in a link. Sample data: Round 1, 2 of 5 testers finished; Round 2 after one fix, 5 of 5.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const C = {
  canvas: "#f7f6f2",
  ink: "#1a1a17",
  soft: "#3a3934",
  muted: "#6b6a63",
  line: "#e4e2da",
  highlight: "#ffe066",
  tape: "#ece3cb",
};

// Uses next/og's bundled font (Geist), the same family as the site.
export default function OpengraphImage() {
  const [r1, r2] = buildDetail(sampleSessions, sampleRounds).metricsByRound;
  const label = { fontSize: 16, letterSpacing: 2, color: C.muted, textTransform: "uppercase" as const };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.canvas }}>
        {Array.from({ length: 19 }, (_, i) => (
          <div
            key={i}
            style={{ position: "absolute", left: 0, right: 0, top: 31 + i * 32, height: 1, background: C.line }}
          />
        ))}
        <div style={{ display: "flex", width: "100%", padding: "64px 72px", gap: 56, alignItems: "center" }}>
          {/* copy */}
          <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <svg viewBox="0 0 24 24" width="48" height="48">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill={C.ink} />
                <path d="M7 12.5l3.2 3.2L17.5 8" fill="none" stroke={C.highlight} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span style={{ fontSize: 34, color: C.ink, letterSpacing: -0.5 }}>FirstTest</span>
            </div>
            <div style={{ marginTop: 40, fontSize: 60, lineHeight: 1.08, color: C.ink, letterSpacing: -1.5 }}>
              Watch five friends try your prototype. Fix what they trip on.
            </div>
            <div style={{ marginTop: 26, fontSize: 27, color: C.soft }}>The hallway usability test, in a link.</div>
          </div>

          {/* sample result card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              position: "relative",
              background: "#ffffff",
              border: `1px solid ${C.line}`,
              borderRadius: 16,
              padding: "34px 34px 30px",
              boxShadow: "0 1px 2px rgba(26,26,23,0.06), 0 12px 32px rgba(26,26,23,0.08)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -14,
                left: 180,
                width: 110,
                height: 26,
                background: C.tape,
                opacity: 0.9,
                transform: "rotate(-2deg)",
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 19, color: C.muted }}>{sampleTest.name.split(" — ")[0]}</span>
              <span
                style={{
                  fontSize: 14,
                  letterSpacing: 2,
                  color: C.ink,
                  background: C.tape,
                  padding: "4px 10px",
                  transform: "rotate(-1.2deg)",
                }}
              >
                SAMPLE DATA
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 22, marginTop: 26 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={label}>Round 1</span>
                <span style={{ fontSize: 84, color: C.muted, lineHeight: 1, letterSpacing: -2 }}>
                  {r1.finished}/{r1.testers}
                </span>
              </div>
              <span style={{ fontSize: 44, color: C.muted, paddingBottom: 14 }}>→</span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={label}>Round 2</span>
                <span style={{ fontSize: 84, color: C.ink, lineHeight: 1, letterSpacing: -2 }}>
                  {r2.finished}/{r2.testers}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 14, fontSize: 21, lineHeight: 1.4, color: C.soft }}>
              <span>testers finished the task</span>
              <span>
                Median time {fmtDuration(r1.medianTimeMs)} → {fmtDuration(r2.medianTimeMs)}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
              <span style={label}>What changed</span>
              <span style={{ marginTop: 6, fontSize: 21, lineHeight: 1.35, color: C.ink, background: C.highlight, padding: "6px 10px" }}>
                Real Today / Tomorrow tabs, and “Book this room” above the fold.
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
