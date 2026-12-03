export default function ScoreRing({ score, size = 56, stroke = 5, tone = "auto", label = true }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const t = tone === "auto" ? (score === 100 ? "good" : score >= 80 ? "ok" : "bad") : tone;
  return (
    <div className={`ring ${t}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-track" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="ring-value" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {label && <span>{score}<small>%</small></span>}
    </div>
  );
}
