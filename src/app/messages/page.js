"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

const css = `
.conv-list{display:flex;flex-direction:column;gap:12px;max-width:820px;width:100%;margin:0 auto}
.conv{display:flex;align-items:center;gap:14px;padding:14px;text-decoration:none;color:inherit;flex-direction:row}
.conv:hover{border-color:#F5F1E8}
.conv-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.conv-name{font:700 20px var(--font-title),sans-serif;text-transform:uppercase;letter-spacing:.04em}
.conv-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;

const when = (iso) =>
  new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Messages() {
  const [user, setUser] = useState(undefined);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  useEffect(() => {
    if (!user) {
      if (user === null) setLoading(false);
      return;
    }
    supabase
      .from("conversations")
      .select("id, buyer_id, seller_id, last_message_at, listing:listings(title), buyer:profiles!buyer_id(username), seller:profiles!seller_id(username)")
      .order("last_message_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setItems(data || []);
        setLoading(false);
      });
  }, [user]);

  if (user === undefined) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  if (!user) {
    return (
      <main className="wrap">
        <section className="card conv-list" style={{ padding: 28, gap: 16 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Messages</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>Connecte-toi pour voir tes conversations.</p>
          <div><Link href="/connexion" className="btn">Se connecter</Link></div>
        </section>
      </main>
    );
  }

  return (
    <main className="wrap">
      <style>{css}</style>
      <div className="conv-list">
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Messages</h1>

        {loading && <p className="muted">Chargement…</p>}
        {error && <p style={{ color: "#FF4D5E", fontWeight: 600 }}>Erreur : {error}</p>}

        {!loading && !error && items.length === 0 && (
          <p className="muted" style={{ fontSize: 16 }}>
            Aucune conversation. Ouvre une annonce et clique sur « Contacter le vendeur ».
          </p>
        )}

        {items.map((c) => {
          const other = c.buyer_id === user.id ? c.seller?.username : c.buyer?.username;
          return (
            <Link key={c.id} href={`/messages/${c.id}`} className="card conv">
              <span className="avatar">{(other || "?")[0]}</span>
              <span className="conv-main">
                <span className="conv-name">{other || "Membre"}</span>
                <span className="muted conv-title">{c.listing?.title || "Annonce supprimée"}</span>
              </span>
              <span className="muted">{when(c.last_message_at)}</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}