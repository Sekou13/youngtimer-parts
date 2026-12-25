const css = `
.legal{width:100%;max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:14px;line-height:1.65;font-size:16px}
.legal p{margin:0}
.legal h2{font-size:26px;margin-top:18px}
.legal ul{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px}
.legal a{color:#F5F1E8;text-decoration:underline}
.legal .note{background:#1C1C1C;border:2px solid #B8B8B8;border-radius:12px;padding:12px 16px}
`;

export default function LegalPage({ title, updated, children }) {
  return (
    <main className="wrap">
      <style>{css}</style>
      <article className="legal">
        <h1 style={{ fontSize: "clamp(32px, 6vw, 48px)" }}>{title}</h1>
        <p className="muted">Dernière mise à jour : {updated}</p>
        {children}
      </article>
    </main>
  );
}