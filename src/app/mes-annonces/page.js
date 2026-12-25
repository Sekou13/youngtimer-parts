"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import CardPhoto from "../../components/CardPhoto";

const css = `
.mine{display:flex;flex-direction:column;gap:14px;max-width:920px;width:100%;margin:0 auto}
.mine-item{display:flex;gap:16px;align-items:center;padding:12px;flex-direction:row;flex-wrap:wrap}
.mine-thumb{width:120px;flex-shrink:0}
.mine-info{flex:1;min-width:200px;display:flex;flex-direction:column;gap:6px}
.mine-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.mine-actions .btn,.mine-actions .btn2{padding:8px 14px;min-height:44px}
.btn-danger{background:#2A1215;color:#FF4D5E;border:2px solid #FF4D5E;border-radius:12px;padding:8px 14px;min-height:44px;font:700 15px var(--font-title),sans-serif;text-transform:uppercase;letter-spacing:.06em;cursor:pointer}
.btn-danger:hover{background:#FF4D5E;color:#121212}
.confirm{width:100%;display:flex;flex-direction:column;gap:10px;padding:12px;background:#2A1215;border:2px solid #FF4D5E;border-radius:12px}
`;

function photoPath(url) {
  const marker = "/listing-photos/";
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export default function MesAnnonces() {
  const [user, setUser] = useState(undefined);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [askId, setAskId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  useEffect(() => {
    if (!user) {
      if (user === null) setLoading(false);
      return;
    }
    supabase
      .from("listings")
      .select("id, title, price, state, city, photos, created_at")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setItems(data || []);
        setLoading(false);
      });
  }, [user]);

  async function remove(item) {
    setBusyId(item.id);
    setError("");

    const { error: err } = await supabase.from("listings").delete().eq("id", item.id).eq("seller_id", user.id);

    if (err) {
      setError("Suppression impossible : " + err.message);
      setBusyId(null);
      return;
    }

    const paths = (item.photos || []).map(photoPath).filter(Boolean);
    if (paths.length) await supabase.storage.from("listing-photos").remove(paths);

    setItems(items.filter((x) => x.id !== item.id));
    setAskId(null);
    setBusyId(null);
  }

  if (user === undefined) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  if (!user) {
    return (
      <main className="wrap">
        <section className="card mine" style={{ padding: 28 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Mes annonces</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>Connecte-toi pour voir tes annonces.</p>
          <div><Link href="/connexion" className="btn">Se connecter</Link></div>
        </section>
      </main>
    );
  }

  return (
    <main className="wrap">
      <style>{css}</style>
      <div className="mine">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Mes annonces ({items.length})</h1>
          <Link href="/publier" className="btn">Publier une annonce</Link>
        </div>

        {loading && <p className="muted">Chargement…</p>}
        {error && <p style={{ color: "#FF4D5E", fontWeight: 600 }} role="alert">Erreur : {error}</p>}

        {!loading && items.length === 0 && (
          <p className="muted" style={{ fontSize: 16 }}>
            Tu n'as aucune annonce. <Link href="/publier" style={{ color: "#F5F1E8" }}>Publie la première</Link>.
          </p>
        )}

        {items.map((l) => (
          <article className="card mine-item" key={l.id}>
            <div className="mine-thumb">
              <CardPhoto src={l.photos?.[0]} alt={l.title} height={90} />
            </div>

            <div className="mine-info">
              <span style={{ fontWeight: 600, fontSize: 18 }}>{l.title}</span>
              <span className="price">{Number(l.price)} €</span>
              <span className="muted">État : {l.state} · {l.city}</span>
            </div>

            <div className="mine-actions">
              <Link href={`/annonces/${l.id}`} className="btn2">Voir</Link>
              <Link href={`/mes-annonces/${l.id}`} className="btn2">Modifier</Link>
              <button className="btn-danger" onClick={() => setAskId(l.id)}>Supprimer</button>
            </div>

            {askId === l.id && (
              <div className="confirm" role="alert">
                <strong style={{ color: "#FF4D5E" }}>Supprimer « {l.title} » ?</strong>
                <span className="muted" style={{ fontSize: 14 }}>
                  L'annonce, ses photos et les conversations liées seront supprimées. Cette action est définitive.
                </span>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button className="btn-danger" onClick={() => remove(l)} disabled={busyId === l.id}>
                    {busyId === l.id ? "Suppression…" : "Oui, supprimer"}
                  </button>
                  <button className="btn2" onClick={() => setAskId(null)}>Annuler</button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
