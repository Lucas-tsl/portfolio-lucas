import { ImageResponse } from "next/og";
import { ARCHIVO_LARGE_B64, GEIST_B64 } from "@/lib/og-fonts";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

interface OGPageProps {
  label: string;
  title: string;
  subtitle?: string;
}

function decode(b64: string): ArrayBuffer {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer as ArrayBuffer;
}

// La ligne verte traverse l'image et plie sous le sceau LT
const LINE_AND_SEAL = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><path d="M-5 520 C200 548 480 560 760 556 L1000 554 L1128 554 L1205 546" fill="none" stroke="#10B981" stroke-width="9" stroke-linejoin="round"/><g transform="translate(1008 430) scale(.92)"><path d="M9 3 Q34 0.5 66 1 Q98 0 121 3.5 Q127.5 4 128 11 Q130.5 38 129.5 66 Q130 98 127 120 Q126.5 127 119 127.5 Q92 130 63 129 Q33 130.5 10 127.5 Q3.5 127 3 120 Q0 95 1 64 Q0 32 2.5 10 Q3 3.5 9 3 Z" fill="#047857"/><path d="M19 20 L32 18.5 L31.5 98.5 L111 98 L112 111 L18.5 111.5 Z M42.5 19 L111.5 18.5 L111 52.5 L98.5 51 L98.5 31.5 L83 31.5 L83.5 87 L70 88.5 L70.5 31.5 L55 32 L55 51.5 L42 52.5 Z" fill="#FAFAFA"/></g></svg>`;

/** Les titres longs (articles) descendent d'un cran pour tenir au-dessus de la ligne. */
function titleSize(title: string): number {
  if (title.length > 70) return 46;
  if (title.length > 40) return 56;
  return 72;
}

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[\s,;:.–—-]+$/, "")}…`;
}

export function createOGPage({ label, title, subtitle }: OGPageProps) {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#09090b",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "56px 72px",
          position: "relative",
          fontFamily: "Geist",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={`data:image/svg+xml;base64,${btoa(LINE_AND_SEAL)}`}
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0 }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#e4e4e7", marginBottom: 44 }}>
          <span>Lucas Troteseil</span>
          <span>{label}</span>
        </div>

        <div
          style={{
            fontFamily: "Archivo Large",
            fontSize: titleSize(title),
            color: "#fafafa",
            lineHeight: 1.08,
            letterSpacing: "-0.015em",
            whiteSpace: "pre-wrap",
            maxWidth: 1040,
          }}
        >
          {shorten(title, 110)}
        </div>

        {subtitle && (
          <div style={{ fontSize: 28, color: "#e4e4e7", lineHeight: 1.4, maxWidth: 880, marginTop: 24 }}>
            {shorten(subtitle, 120)}
          </div>
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Archivo Large", data: decode(ARCHIVO_LARGE_B64), weight: 400, style: "normal" },
        { name: "Geist", data: decode(GEIST_B64), weight: 400, style: "normal" },
      ],
    }
  );
}
