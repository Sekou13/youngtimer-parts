"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Stars from "./Stars";
import { supabase } from "../lib/supabase";

const css = `
.review-form{padding:20px;gap:14px;max-width:560px}
.review-form .in{width:100%;flex:none}
.star-input{display:flex;gap:2px}
.star-btn{background:none;border:0;font-size:34px;line-height:1;color:#4A4A4A;cursor:pointer;min-width:44px;min-height:44px;padding:0}
.star-btn.on{color:#F04A60}
.rev-error{margin:0;color:#FF4D5E;font:600 14px var(--font-body),sans-serif}
.rev-note{padding:20px;gap:12px;max-width:560px}
`;

const fmt = (n) => n.toFixed(1).replace(".", ",");

export default function ReviewsSection({ initialReviews = [], sellerId, sellerName }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [user, setUser] = useState(undefined);
  const [me, setMe] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setMe("");
      return;
    }
    supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single()
      .then(({ data }) => setMe(data?.username || ""));
  }, [user]);

  const count = reviews.length;
  const average = count ? reviews.reduce((t, r) => t + r.rating, 0) / count : 0;

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (!rating) return setError("Choisis une note de 1 à 5 étoiles.");
    if (text.trim().length < 3) return setError("Écris un petit commentaire (3 caractères minimum).");

    setLoading(true);

    const { error: insertError } = await supabase.from("reviews").insert({
      seller_id: sellerId,
      author_id: user.id,
      rating,
      comment: text.trim(),
    });

    if (insertError) {
      setError("Ton avis n'a pas pu être enregistré : " + insertError.message);
      setLoading(false);
      return;
    }

    setReviews([{ author: me || "Moi", rating, date: "À l'instant", text: text.trim() }, ...reviews]);
    setRating(0);
    setText("");
    setLoading(false);
  }

  let formBlock = null;

  if (user === undefined) {
    formBlock = null;
  } else if (!user) {
    formBlock = (
      <div className="card rev-note">
        <h3 className="lb" style={{ fontSize: 16, margin: 0 }}>Laisser un avis</h3>
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>
          Connecte-toi pour laisser un avis à {sellerName}.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/connexion" className="btn">Se connecter</Link>
          <Link href="/inscription" className="btn2">Créer un compte</Link>
        </div>
      </div>
    );
  } else if (user.id === sellerId) {
    formBlock = null;
  } else {
    formBlock = (
      <form className="card review-form" onSubmit={submit} noValidate>
        <h3 className="lb" style={{ fontSize: 16, margin: 0 }}>Laisser un avis à {sellerName}</h3>

        <div>
          <div className="star-input" role="radiogroup" aria-label="Note sur 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                className={n <= (hover || rating) ? "star-btn on" : "star-btn"}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onMouseLeave={() => setHover(0)}
              >
                ★
              </button>
            ))}
          </div>
          <span className="muted">{rating ? `Ta note : ${rating} / 5` : "Clique sur une étoile"}</span>
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Ton avis sera publié sous le pseudo : <strong style={{ color: "#F04A60" }}>{me || "…"}</strong>
        </p>

        <label className="lb">
          Ton commentaire
          <textarea className="in" rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        </label>

        {error && <p className="rev-error" role="alert">{error}</p>}

        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Publication…" : "Publier mon avis"}
        </button>
      </form>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <style>{css}</style>
      <h2 style={{ fontSize: 26 }}>Avis ({count})</h2>

      {count > 0 ? (
        <div className="seller-rate">
          <Stars value={average} size={24} />
          <span style={{ fontSize: 20, fontWeight: 600 }}>{fmt(average)} / 5</span>
          <span className="muted">({count} avis)</span>
        </div>
      ) : (
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>
          Ce vendeur n'a pas encore reçu d'avis.
        </p>
      )}

      {formBlock}

      <div className="reviews">
        {reviews.map((r, i) => (
          <article className="card review" key={i}>
            <div className="review-head">
              <Stars value={r.rating} size={16} />
              <span className="muted">{r.author} · {r.date}</span>
            </div>
            <p style={{ margin: 0, lineHeight: 1.5 }}>{r.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}