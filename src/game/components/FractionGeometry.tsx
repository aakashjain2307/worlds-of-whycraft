import type { CSSProperties } from "react";

import type { Fraction } from "../fractions.js";

type FractionGraphicProps = {
  value: Fraction;
  label?: string;
  className?: string;
  filledColor?: string;
  emptyColor?: string;
  strokeColor?: string;
};

const DENOMINATOR_NAMES: Readonly<Record<number, [string, string]>> = {
  1: ["whole", "wholes"],
  2: ["half", "halves"],
  3: ["third", "thirds"],
  4: ["quarter", "quarters"],
  5: ["fifth", "fifths"],
  6: ["sixth", "sixths"],
  7: ["seventh", "sevenths"],
  8: ["eighth", "eighths"],
  9: ["ninth", "ninths"],
  10: ["tenth", "tenths"],
  12: ["twelfth", "twelfths"],
};

const NUMBER_NAMES: Readonly<Record<number, string>> = {
  0: "zero",
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
};

export function describeFraction(value: Fraction): string {
  const numerator = NUMBER_NAMES[value.numerator] ?? String(value.numerator);
  const denominatorNames = DENOMINATOR_NAMES[value.denominator];
  if (denominatorNames === undefined) {
    return `${value.numerator} over ${value.denominator}`;
  }
  const denominator = denominatorNames[value.numerator === 1 ? 0 : 1];
  return `${numerator} ${denominator}`;
}

function pointOnCircle(index: number, divisions: number): [number, number] {
  const angle = -Math.PI / 2 + (index / divisions) * Math.PI * 2;
  return [50 + Math.cos(angle) * 46, 50 + Math.sin(angle) * 46];
}

function sectorPath(index: number, divisions: number): string {
  const [startX, startY] = pointOnCircle(index, divisions);
  const [endX, endY] = pointOnCircle(index + 1, divisions);
  const largeArc = 1 / divisions > 0.5 ? 1 : 0;
  return `M 50 50 L ${startX} ${startY} A 46 46 0 ${largeArc} 1 ${endX} ${endY} Z`;
}

export function FractionCircle({
  value,
  label,
  className,
  filledColor = "var(--coral, #F47B68)",
  emptyColor = "var(--cream, #FFF4DA)",
  strokeColor = "var(--ink, #211A3A)",
}: FractionGraphicProps) {
  const divisions = Math.max(1, value.denominator);
  const filled = Math.min(divisions, Math.max(0, value.numerator));
  const accessibleLabel = label ?? describeFraction(value);

  return (
    <svg
      aria-label={accessibleLabel}
      className={className}
      role="img"
      viewBox="0 0 100 100"
    >
      {divisions === 1 ? (
        <circle
          cx="50"
          cy="50"
          fill={filled === 1 ? filledColor : emptyColor}
          r="46"
          stroke={strokeColor}
          strokeWidth="3"
        />
      ) : (
        Array.from({ length: divisions }, (_, index) => (
          <path
            d={sectorPath(index, divisions)}
            fill={index < filled ? filledColor : emptyColor}
            key={index}
            stroke={strokeColor}
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
        ))
      )}
    </svg>
  );
}

export function FractionBar({
  value,
  label,
  className,
  filledColor = "var(--gold, #F6C453)",
  emptyColor = "var(--cream, #FFF4DA)",
  strokeColor = "var(--ink, #211A3A)",
}: FractionGraphicProps) {
  const divisions = Math.max(1, value.denominator);
  const filled = Math.min(divisions, Math.max(0, value.numerator));

  return (
    <svg
      aria-label={label ?? describeFraction(value)}
      className={className}
      preserveAspectRatio="none"
      role="img"
      viewBox={`0 0 ${divisions} 1`}
    >
      {Array.from({ length: divisions }, (_, index) => (
        <rect
          fill={index < filled ? filledColor : emptyColor}
          height="0.92"
          key={index}
          stroke={strokeColor}
          strokeWidth="0.06"
          vectorEffect="non-scaling-stroke"
          width="0.92"
          x={index + 0.04}
          y="0.04"
        />
      ))}
    </svg>
  );
}

export function FractionNotation({ value, className }: { value: Fraction; className?: string }) {
  const stack: CSSProperties = {
    display: "inline-grid",
    gridTemplateRows: "1fr 1fr",
    lineHeight: 1,
    minWidth: "1.25em",
    textAlign: "center",
    verticalAlign: "middle",
  };
  const numerator: CSSProperties = {
    borderBottom: "0.1em solid currentColor",
    padding: "0 0.12em 0.08em",
  };

  return (
    <span aria-label={describeFraction(value)} className={className} role="img" style={stack}>
      <span aria-hidden="true" style={numerator}>
        {value.numerator}
      </span>
      <span aria-hidden="true" style={{ padding: "0.08em 0.12em 0" }}>
        {value.denominator}
      </span>
    </span>
  );
}

type ChoiceButtonProps = FractionGraphicProps & {
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  visual?: "circle" | "bar";
};

export function FractionChoiceButton({
  selected,
  onSelect,
  disabled = false,
  visual = "circle",
  ...graphicProps
}: ChoiceButtonProps) {
  const Graphic = visual === "circle" ? FractionCircle : FractionBar;
  const label = graphicProps.label ?? describeFraction(graphicProps.value);

  return (
    <button
      aria-label={`Choose ${label}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      type="button"
    >
      <Graphic {...graphicProps} label={label} />
      <FractionNotation value={graphicProps.value} />
    </button>
  );
}

export function FractionFillMeter({
  value,
  label,
  className,
}: Pick<FractionGraphicProps, "value" | "label" | "className">) {
  const denominator = Math.max(1, value.denominator);
  const numerator = Math.min(denominator, Math.max(0, value.numerator));

  return (
    <svg
      aria-label={label ?? `${describeFraction(value)} full`}
      aria-valuemax={denominator}
      aria-valuemin={0}
      aria-valuenow={numerator}
      aria-valuetext={`${describeFraction(value)} full`}
      className={className}
      preserveAspectRatio="none"
      role="meter"
      viewBox={`0 0 ${denominator} 1`}
    >
      <rect
        fill="var(--paper, #F7E6BF)"
        height="0.9"
        stroke="var(--ink, #211A3A)"
        strokeWidth="0.08"
        vectorEffect="non-scaling-stroke"
        width={denominator}
        y="0.05"
      />
      <rect
        fill="var(--gold, #F6C453)"
        height="0.9"
        width={numerator}
        y="0.05"
      />
      {Array.from({ length: denominator - 1 }, (_, index) => (
        <line
          key={index}
          stroke="var(--ink, #211A3A)"
          strokeWidth="0.05"
          vectorEffect="non-scaling-stroke"
          x1={index + 1}
          x2={index + 1}
          y1="0.05"
          y2="0.95"
        />
      ))}
    </svg>
  );
}
