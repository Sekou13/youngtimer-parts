export default function CardPhoto({ src, height = 140, alt = "" }) {
  if (!src) {
    return (
      <div className="ph" style={{ height }}>
        Pas de photo
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      style={{
        display: "block",
        width: "100%",
        height,
        objectFit: "cover",
        borderRadius: 12,
        border: "1px solid #4A4A4A",
      }}
    />
  );
}
