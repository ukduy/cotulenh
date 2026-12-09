import type { Kind, Side } from "../game/engine";

// Original vector insignia inspired by the user's physical-piece references.
// Each type has a distinct silhouette; no downloaded third-party artwork.
export function Insignia({ kind }: { kind: Kind }) {
  switch (kind) {
    case "commander":
      return (
        <path d="m16 2 4.1 8.4 9.3 1.4-6.7 6.5 1.6 9.2-8.3-4.3-8.3 4.3 1.6-9.2-6.7-6.5 9.3-1.4Z" />
      );
    case "headquarters":
      return (
        <>
          <path d="M3 17h7v12H3zm19 0h7v12h-7zM11 12h10v17h-4v-7h-2v7h-4zM8 11l8-6 8 6z" />
          <path
            d="M16 1v4M6 21h1m18 0h1M14 16h4"
            fill="none"
            stroke="var(--token-field,currentColor)"
            strokeWidth="1.6"
          />
          <path
            d="M5 15V9m22 6V9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </>
      );
    case "infantry":
      return (
        <>
          <path d="M7 11a9 9 0 0 1 18 0zm-2 1h22v3H5zM12 17h8v4h-8zM2 21h26v3H2zm8 2h4l-2 7H8zm11 0h3l3 5-3 1z" />
          <path d="M25 22h6M6 19v2" stroke="currentColor" strokeWidth="2" />
        </>
      );
    case "militia":
      return (
        <>
          <path d="M7 29c0-6 4-9 9-9s9 3 9 9zM10 12c0-5 3-8 7-8 4 0 6 4 5 8l-3 1v5l-5 2-4-5zM7 12C6 7 10 2 16 2c4 0 7 3 8 6L8 15z" />
          <path
            d="m9 23 9 6M12 22l9 7"
            fill="none"
            stroke="var(--token-field,currentColor)"
            strokeWidth="1.3"
          />
          <path d="m7 12-3 8 5-4z" />
        </>
      );
    case "engineer":
      return (
        <>
          <path d="M2 20h28v4H2zM3 24h3v6H3zm9 0h3v6h-3zm8 0h3v6h-3zm7 0h3v6h-3z" />
          <path
            d="M3 20 9 8l7 12 7-12 6 12M9 8h14M3 20h26M9 8v12m7-12v12m7-12v12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </>
      );
    case "tank":
      return (
        <>
          <path d="M3 19h25l3 4-3 5H5l-4-4zm6-8h12l4 6H5zm10 1h13v3H19z" />
          <rect x="9" y="8" width="8" height="3" rx="1" />
          {[7, 13, 19, 25].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="23.5"
              r="2.2"
              fill="var(--token-field,currentColor)"
            />
          ))}
        </>
      );
    case "artillery":
      return (
        <>
          <path d="m6 4 4-2 12 16-4 3zM10 20h17v3H10zm12 2 9 6-1 2-13-7z" />
          <circle cx="11" cy="25" r="5" />
          <circle
            cx="11"
            cy="25"
            r="2.5"
            fill="var(--token-field,currentColor)"
          />
          <path
            d="m16 17-5 5M20 17l-4 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </>
      );
    case "antiair":
      return (
        <>
          <path d="m9 2 3-1 9 17-3 2zM14 2l2-1 9 16-2 2zM4 23h25v3H4zM12 18h12v5H12z" />
          {[8, 25].map((x) => (
            <g key={x}>
              <circle cx={x} cy="27" r="3.3" />
              <circle
                cx={x}
                cy="27"
                r="1.5"
                fill="var(--token-field,currentColor)"
              />
            </g>
          ))}
          <path d="M18 19v-6" stroke="currentColor" strokeWidth="2" />
        </>
      );
    case "missile":
      return (
        <>
          <path d="M10 23C12 13 20 6 29 3c-2 10-9 17-18 20zm1-8-7 1-2 9 8-3zm7 7-2 8 9-3 1-7zM8 24l-5 5 2-7z" />
          <circle
            cx="22"
            cy="10"
            r="2"
            fill="var(--token-field,currentColor)"
          />
        </>
      );
    case "aircraft":
      return (
        <path d="M15 2h2l2 11 11 7v3l-11-3-1 6 5 3v2l-7-2-7 2v-2l5-3-1-6-11 3v-3l11-7z" />
      );
    case "navy":
      return (
        <>
          <path d="m2 21 28-2-5 8H8zM8 15h16v5H8zm5-5h7v5h-7zM17 3h2v7h-2zM5 18h3v3H5z" />
          <path
            d="M1 29q4-3 8 0t8 0 8 0 6 0M18 5h8v4h-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </>
      );
  }
}
export function Glyph({ kind, size = 22 }: { kind: Kind; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className="unit-insignia"
    >
      <Insignia kind={kind} />
    </svg>
  );
}
export function PieceToken({ kind, side }: { kind: Kind; side: Side }) {
  return (
    <g
      className={`piece-token token-${side}`}
      aria-hidden="true"
      pointerEvents="none"
    >
      <circle className="token-shadow" r="21" cy="2" />
      <circle className="token-rim" r="21" />
      <circle className="token-face" r="18.9" />
      <circle className="token-engraving" r="17.3" />
      <g transform="translate(-13 -13) scale(.8125)" className="token-symbol">
        <Insignia kind={kind} />
      </g>
    </g>
  );
}
