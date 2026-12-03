import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const alt = "Bharat News 48";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#12151a", color: "white", display: "flex", flexDirection: "column", justifyContent: "center", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 84, height: 84, background: "#C10907", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700 }}>48</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>Bharat News</div>
        </div>
        <div style={{ marginTop: 28, fontSize: 28, color: "#f4f1eb" }}>Hindi and English digital news</div>
      </div>
    ),
    { ...size },
  );
}
