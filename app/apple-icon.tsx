import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1a1a17" }}>
        <svg viewBox="0 0 24 24" width="180" height="180">
          <path
            d="M7 12.5l3.2 3.2L17.5 8"
            fill="none"
            stroke="#ffe066"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
