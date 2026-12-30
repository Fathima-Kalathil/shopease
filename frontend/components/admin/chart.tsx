import { useId } from "react";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function niceTop(max: number) {
  if (max <= 0) return 4;
  const raw = max / 4;
  const exp = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nf * exp * 4;
}

export function LineChart({
  data,
  format = (n) => String(n),
  color = "#0f766e",
}: {
  data: { label: string; value: number }[];
  format?: (n: number) => string;
  color?: string;
}) {
  const gradientId = `fill-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const W = 600;
  const H = 240;
  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 34;

  const top = niceTop(Math.max(...data.map((d) => d.value), 0));
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(data.length - 1, 1);
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / top);

  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.value)}`).join(" ");
  const area = `${line} L${x(data.length - 1)},${H - padB} L${x(0)},${H - padB} Z`;
  const ticks = [0, 1, 2, 3, 4].map((t) => (top / 4) * t);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Chart of the last 7 days">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="#e8edf3" />
          <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
            {compact.format(t)}
          </text>
        </g>
      ))}

      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {data.map((d, i) => (
        <g key={d.label}>
          <circle cx={x(i)} cy={y(d.value)} r="4" fill="#fff" stroke={color} strokeWidth="2">
            <title>{`${d.label}: ${format(d.value)}`}</title>
          </circle>
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="#94a3b8">
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
