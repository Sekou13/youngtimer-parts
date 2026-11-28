export default function Stars({ value, size = 18 }) {
  const pct = (value / 5) * 100;
  const base = { fontSize: size, lineHeight: 1, letterSpacing: 2, whiteSpace: "nowrap" };

  return (
    <span
      role="img"
      aria-label={`Note : ${value.toFixed(1)} sur 5`}
      style={{ ...base, position: "relative", display: "inline-block" }}
    >
      <span style={{ ...base, color: "#4A4A4A" }}>★★★★★</span>
      <span
        style={{
          ...base,
          position: "absolute",
          left: 0,
          top: 0,
          overflow: "hidden",
          width: `${pct}%`,
          color: "#F04A60",
        }}
      >
        ★★★★★
      </span>
    </span>
  );
}