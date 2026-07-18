import { useEffect, useState } from "react";
import type { ButtonHTMLAttributes, DragEvent, ReactNode } from "react";

export type FractionValue = {
  numerator: number;
  denominator: number;
};

export type WorldArtworkArt = {
  kind: string;
  brokenSrc: string;
  restoredSrc: string;
  victorySrc: string;
  brokenLabel: string;
  restoredLabel: string;
  fallbackGradient: string;
  landmarkIcons: readonly [string, string, string, string];
  mascot: string;
};

type MagicButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  tone?: "primary" | "secondary" | "quiet" | "danger";
};

export function MagicButton({
  children,
  className = "",
  icon,
  tone = "primary",
  ...props
}: MagicButtonProps) {
  return (
    <button className={`magic-button magic-button--${tone} ${className}`} {...props}>
      {icon ? <span className="magic-button__icon">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}

export function DiscoveryButton({
  icon,
  label,
  reaction,
  found,
  onDiscover,
}: {
  icon: string;
  label: string;
  reaction: string;
  found: boolean;
  onDiscover: () => void;
}) {
  return (
    <button
      type="button"
      className={`discovery-button ${found ? "is-found" : ""}`}
      aria-label={found ? `${label}, discovered: ${reaction}` : `Hidden discovery: ${label}`}
      onClick={onDiscover}
      disabled={found}
    >
      <span aria-hidden="true">{found ? "✓" : icon}</span>
      <span><small>{found ? "DISCOVERED" : "WHAT’S THIS?"}</small><strong>{found ? reaction : label}</strong></span>
    </button>
  );
}

export function FractionLabel({ value, compact = false }: { value: FractionValue; compact?: boolean }) {
  if (compact) return <span aria-label={`${value.numerator} over ${value.denominator}`}>{value.numerator}/{value.denominator}</span>;
  return (
    <span className="fraction-label" aria-label={`${value.numerator} over ${value.denominator}`}>
      <span>{value.numerator}</span>
      <span aria-hidden="true" />
      <span>{value.denominator}</span>
    </span>
  );
}

function polarPoint(cx: number, cy: number, radius: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

function sectorPath(denominator: number, radius = 42) {
  const start = polarPoint(50, 50, radius, 0);
  const end = polarPoint(50, 50, radius, 360 / denominator);
  const largeArc = 360 / denominator > 180 ? 1 : 0;
  return `M 50 50 L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export function CakeDiagram({
  denominator,
  hideNotation = false,
  accent = "coral",
  wholeLabel = "cake",
}: {
  denominator: number;
  hideNotation?: boolean;
  accent?: "coral" | "gold";
  wholeLabel?: string;
}) {
  return (
    <div className={`cake-diagram cake-diagram--${accent}`}>
      <div className="equal-whole-seal" aria-hidden="true">same {wholeLabel}</div>
      <svg viewBox="0 0 120 120" role="img" aria-label={`One identical ${wholeLabel} split into ${denominator} equal pieces`}>
        <defs>
          <radialGradient id={`cake-${denominator}`} cx="35%" cy="28%">
            <stop offset="0" stopColor="#fff1a8" />
            <stop offset="1" stopColor="#e9a34f" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="50" fill={`url(#cake-${denominator})`} stroke="#211a3a" strokeWidth="5" />
        {Array.from({ length: denominator }, (_, index) => {
          const point = polarPoint(60, 60, 50, (360 / denominator) * index);
          return <line key={index} x1="60" y1="60" x2={point.x} y2={point.y} stroke="#5d3155" strokeWidth="2.5" />;
        })}
        <circle cx="45" cy="38" r="4" fill="#fff7cf" opacity=".7" />
        <circle cx="75" cy="75" r="3" fill="#ba5f4d" opacity=".75" />
      </svg>
      <div className={`cake-diagram__label ${hideNotation ? "is-hidden" : ""}`}>
        <FractionLabel value={{ numerator: 1, denominator }} /> each
      </div>
    </div>
  );
}

export function FractionPiece({ denominator, label }: { denominator: number; label?: string }) {
  const scale = denominator === 4 ? 1 : 0.82;
  return (
    <span className="fraction-piece" style={{ "--piece-scale": scale } as React.CSSProperties}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={sectorPath(denominator)} fill={denominator === 4 ? "#f47b68" : "#f6c453"} stroke="#211a3a" strokeWidth="5" />
        <circle cx="50" cy="50" r="3" fill="#fff4da" />
      </svg>
      <strong>{label ?? `1/${denominator}`}</strong>
    </span>
  );
}

export function WorldArtwork({
  restored = 0,
  hero = false,
  compact = false,
  victory = false,
  art,
}: {
  restored?: number;
  hero?: boolean;
  compact?: boolean;
  victory?: boolean;
  art?: WorldArtworkArt;
}) {
  const resolvedArt = art ?? {
    kind: "dragon",
    brokenSrc: "/generated/dragon-demo/assets/world-map-broken.png",
    restoredSrc: "/generated/dragon-demo/assets/world-map-restored.png",
    victorySrc: "/generated/dragon-demo/assets/restored-world-victory.png",
    brokenLabel: "The cracked Dragon Kingdom",
    restoredLabel: "The bright restored Dragon Kingdom",
    fallbackGradient: "linear-gradient(#2f2964 0 42%, #57477c 72%, #27204d 100%)",
    landmarkIcons: ["♨", "◁", "⚗", "♜"] as const,
    mascot: "•ᴥ•",
  };
  const [brokenLoaded, setBrokenLoaded] = useState(false);
  const [restoredLoaded, setRestoredLoaded] = useState(false);
  const [victoryLoaded, setVictoryLoaded] = useState(false);
  const full = restored >= 4;
  const restoreProgress = Math.min(Math.max(restored / 4, 0), 1);
  const generatedReady = victory
    ? victoryLoaded
    : brokenLoaded && (restoreProgress === 0 || restoredLoaded);

  useEffect(() => {
    setBrokenLoaded(false);
    setRestoredLoaded(false);
    setVictoryLoaded(false);
  }, [resolvedArt.brokenSrc, resolvedArt.restoredSrc, resolvedArt.victorySrc]);

  return (
    <div
      className={`world-art world-art--${resolvedArt.kind} ${full ? "is-restored" : ""} ${generatedReady ? "has-generated-art" : ""} ${hero ? "world-art--hero" : ""} ${compact ? "world-art--compact" : ""}`}
      style={{ "--restore-progress": restoreProgress, "--world-fallback": resolvedArt.fallbackGradient } as React.CSSProperties}
      aria-label={full ? resolvedArt.restoredLabel : `${resolvedArt.brokenLabel} with ${restored} areas restored`}
      role="img"
    >
      <div className="world-art__generated" aria-hidden="true">
        {victory ? (
          <img
            className="world-art__generated-image world-art__generated-image--victory"
            src={resolvedArt.victorySrc}
            alt=""
            draggable={false}
            onLoad={() => setVictoryLoaded(true)}
            onError={() => setVictoryLoaded(false)}
          />
        ) : (
          <>
            <img
              className="world-art__generated-image world-art__generated-image--broken"
              src={resolvedArt.brokenSrc}
              alt=""
              draggable={false}
              onLoad={() => setBrokenLoaded(true)}
              onError={() => setBrokenLoaded(false)}
            />
            <img
              className="world-art__generated-image world-art__generated-image--restored"
              src={resolvedArt.restoredSrc}
              alt=""
              draggable={false}
              onLoad={() => setRestoredLoaded(true)}
              onError={() => setRestoredLoaded(false)}
            />
          </>
        )}
      </div>
      <div className="world-art__fallback" aria-hidden="true">
        <div className="world-art__sky-orb" />
        <div className="world-art__cloud world-art__cloud--one" />
        <div className="world-art__cloud world-art__cloud--two" />
        <div className="world-art__mountain world-art__mountain--back" />
        <div className="world-art__mountain world-art__mountain--front" />
        <div className="world-art__island world-art__island--left">
          <span className="world-art__house">{resolvedArt.landmarkIcons[0]}</span>
        </div>
        <div className="world-art__island world-art__island--right">
          <span className="world-art__ship">{resolvedArt.landmarkIcons[1]}</span>
        </div>
        <div className="world-art__island world-art__island--small">
          <span className="world-art__flask">{resolvedArt.landmarkIcons[2]}</span>
        </div>
        <div className="world-art__island world-art__island--castle">
          <span className="world-art__castle">{resolvedArt.landmarkIcons[3]}</span>
        </div>
        <svg className="world-art__path" viewBox="0 0 700 320" preserveAspectRatio="none">
          <path d="M110 226 C215 138 283 292 385 205 S560 135 625 112" />
        </svg>
        <div className="world-art__dragon"><span>◖</span><span>{resolvedArt.mascot}</span><span>◗</span></div>
        {Array.from({ length: 14 }, (_, i) => <i className="world-art__spark" style={{ "--i": i } as React.CSSProperties} key={i} />)}
      </div>
    </div>
  );
}

export function ProgressShards({ completed }: { completed: number }) {
  return (
    <div className="progress-shards" aria-label={`${completed} of 3 world fragments restored`}>
      {[0, 1, 2].map((index) => (
        <span className={index < completed ? "is-filled" : ""} key={index} aria-hidden="true">◆</span>
      ))}
      <small>{completed < 3 ? "Repairing the realm" : "Castle unlocked"}</small>
    </div>
  );
}

export function Dialogue({
  portrait,
  speaker,
  children,
  mood = "warm",
}: {
  portrait?: ReactNode;
  speaker: string;
  children: ReactNode;
  mood?: "warm" | "alert" | "success";
}) {
  return (
    <aside className={`dialogue dialogue--${mood}`} aria-live="polite">
      {portrait ? <div className="dialogue__portrait" aria-hidden="true">{portrait}</div> : null}
      <div>
        <strong>{speaker}</strong>
        <p>{children}</p>
      </div>
    </aside>
  );
}

export function SceneFrame({
  eyebrow,
  title,
  prompt,
  character,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  prompt: string;
  character?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="scene-frame">
      <header className="scene-frame__header">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{prompt}</p>
        </div>
        {character ? <div className="scene-frame__character">{character}</div> : null}
      </header>
      <div className="scene-frame__play">{children}</div>
      {footer ? <footer className="scene-frame__footer">{footer}</footer> : null}
    </section>
  );
}

export function DropTarget({
  children,
  onDropValue,
  onActivate,
  label,
  className = "",
}: {
  children: ReactNode;
  onDropValue?: (value: string) => void;
  onActivate?: () => void;
  label: string;
  className?: string;
}) {
  const receive = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onDropValue?.(event.dataTransfer.getData("text/plain"));
  };
  return (
    <button
      type="button"
      className={`drop-target ${className}`}
      aria-label={label}
      onDragOver={(event) => event.preventDefault()}
      onDrop={receive}
      onClick={onActivate}
    >
      {children}
    </button>
  );
}

export function SparkIcon() {
  return <span aria-hidden="true">✦</span>;
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return <span aria-hidden="true">{muted ? "♩̸" : "♫"}</span>;
}
