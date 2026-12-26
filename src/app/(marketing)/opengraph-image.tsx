import { ImageResponse } from "next/og";

export const alt = "Ledgerly: know who renews, who paid and who owes you.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori cannot read CSS variables, so these are the light theme tokens written out.
const INK = "#1c2330";
const MUTED = "#5f6774";
const PAPER = "#f9fafb";
const LINE = "#e3e6ea";
const BLUE = "#0062a3";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, padding: 80, borderBottom: `12px solid ${BLUE}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: BLUE, color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 600 }}>L</div>
          <div style={{ fontSize: 36, fontWeight: 600, color: INK }}>Ledgerly</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 600, color: INK, lineHeight: 1.1, maxWidth: 900, letterSpacing: -1.5 }}>Know who renews, who paid and who owes you.</div>
          <div style={{ fontSize: 30, color: MUTED, borderTop: `2px solid ${LINE}`, paddingTop: 24 }}>Subscription billing: plans, invoices, card payments and revenue.</div>
        </div>
      </div>
    ),
    size,
  );
}
