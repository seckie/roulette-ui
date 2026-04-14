const PALETTE = [
  "#e74c3c",
  "#2c3e50",
  "#f1c40f",
  "#27ae60",
  "#3498db",
  "#e67e22",
  "#9b59b6",
  "#16a085",
];

const RADIUS = 180;
const CENTER = 200;

function polar(angleDeg: number, r: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [CENTER + r * Math.cos(rad), CENTER + r * Math.sin(rad)];
}

function sectorPath(startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(startDeg, RADIUS);
  const [x2, y2] = polar(endDeg, RADIUS);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function truncateForAngle(label: string, angleDeg: number): string {
  const maxChars = Math.max(3, Math.floor(angleDeg / 3));
  const chars = Array.from(label);
  if (chars.length <= maxChars) return label;
  return chars.slice(0, Math.max(1, maxChars - 1)).join("") + "…";
}

type WheelProps = {
  items: string[];
  rotationDeg: number;
  highlightIndex: number | null;
  transitionMs: number;
  onTransitionEnd?: () => void;
  onHighlightEnd?: () => void;
  reducedMotion: boolean;
};

export function Wheel({
  items,
  rotationDeg,
  highlightIndex,
  transitionMs,
  onTransitionEnd,
  onHighlightEnd,
  reducedMotion,
}: WheelProps) {
  const n = items.length;
  const segmentAngle = 360 / n;

  return (
    <svg
      className="wheel-svg"
      viewBox="0 0 400 400"
      role="img"
      aria-label="Roulette wheel"
    >
      <g
        className="wheel-rotor"
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transformOrigin: `${CENTER}px ${CENTER}px`,
          transition:
            transitionMs > 0
              ? `transform ${transitionMs}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
              : "none",
        }}
        onTransitionEnd={(e) => {
          if (e.propertyName === "transform") onTransitionEnd?.();
        }}
      >
        {items.map((label, i) => {
          const start = i * segmentAngle;
          const end = start + segmentAngle;
          const mid = start + segmentAngle / 2;
          const [tx, ty] = polar(mid, RADIUS * 0.62);
          const isHighlight = highlightIndex === i;
          return (
            <g
              key={i}
              className={
                isHighlight
                  ? reducedMotion
                    ? "sector sector-highlight-static"
                    : "sector sector-highlight"
                  : "sector"
              }
              onAnimationEnd={(e) => {
                if (
                  isHighlight &&
                  (e.animationName === "sector-pulse" ||
                    e.animationName === "sector-pulse-static")
                ) {
                  onHighlightEnd?.();
                }
              }}
            >
              <path
                d={sectorPath(start, end)}
                fill={PALETTE[i % PALETTE.length]}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={tx}
                y={ty}
                transform={`rotate(${mid} ${tx} ${ty})`}
                fill="#ffffff"
                fontSize={Math.max(10, Math.min(18, segmentAngle / 2.2))}
                textAnchor="middle"
                dominantBaseline="middle"
                pointerEvents="none"
              >
                {truncateForAngle(label, segmentAngle)}
              </text>
            </g>
          );
        })}
      </g>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS + 4}
        fill="none"
        stroke="#1a1a1a"
        strokeWidth={4}
      />
      <polygon
        points={`${CENTER - 14},18 ${CENTER + 14},18 ${CENTER},52`}
        fill="#1a1a1a"
      />
    </svg>
  );
}
