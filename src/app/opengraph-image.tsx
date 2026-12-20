import { ImageResponse } from "next/og";
export const alt = "BALAM Beauty & Aesthetics · Medicina estética y cosmetología en Ficoa, Ambato";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function SocialImage() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#571d2b", color: "#f5f0e8", padding: "66px 80px", flexDirection: "column", justifyContent: "space-between" }}>
    <div style={{ display: "flex", flexDirection: "column" }}><div style={{ display: "flex", fontSize: 100, letterSpacing: 20 }}>BALAM</div><div style={{ display: "flex", fontSize: 21, letterSpacing: 7 }}>BEAUTY & AESTHETICS</div></div>
    <div style={{ display: "flex", fontSize: 64, lineHeight: 1.1 }}>Todo empieza por ti.</div>
    <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #b68e8e", paddingTop: 24, fontSize: 22 }}><span>Medicina estética · Cosmetología · Belleza</span><span>Ficoa, Ambato</span></div>
  </div>, size);
}
