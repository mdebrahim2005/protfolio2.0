import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = await readFile(join(process.cwd(), "src/assets/ibrahim-portrait.jpg"), "base64");

// The picture shown when the site is shared. CSS variables do not work here,
// so the dark theme colors are repeated.
export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#0d1320", color: "#eef1f6" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: 72 }}>
        <div style={{ fontSize: 92, letterSpacing: -3 }}>{site.name}</div>
        <div style={{ fontSize: 38, marginTop: 20, color: "#f5b547" }}>{site.role}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/jpeg;base64,${portrait}`} width={534} height={630} alt="" />
    </div>,
    size,
  );
}
