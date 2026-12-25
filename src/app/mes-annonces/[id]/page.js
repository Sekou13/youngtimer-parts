"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { brands, states } from "../../../data/listings";
import { supabase } from "../../../lib/supabase";
import CardPhoto from "../../../components/CardPhoto";

const css = `
.form-page{width:100%;max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:20px}
.form-page .in{width:100%;flex:none}
.form-page textarea.in{resize:vertical}
.form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.field-error{margin:0;color:#FF4D5E;font:600 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none}
.form-page .in[aria-invalid="true"]{border-color:#FF4D5E;box-shadow:0 0 0 1px #FF4D5E}
.form-alert{color:#FF4D5E;background:#2A1215;border:2px solid #FF4D5E;border-radius:12px;padding:12px 16px;font:700 15px var(--font-body),sans-serif}
.form-ok{color:#F5F1E8;background:#1C1C1C;border:2px solid #B8B8B8;border-radius:12px;padding:12px 16px;font:600 15px var(--font-body),sans-serif}
.thumbs-row{display:flex;gap:10px;flex-wrap:wrap}
.thumbs-row > div{width:110px}
`;

export default function ModifierAnnonce() {
  const { id } = useParams();
  const listingId = Number(id);

  const [user, setUser] = useState(undefined);
  const [form, setForm] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .eq("seller_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true);
          return;
        }
        setPhotos(data.photos || []);
        setForm({
          title: data.title,
          description: data.description,
          brand: data.brand,
          model: data.model,
          years: data.years,
          price: String(Number(data.price)),
          state: data.state,
          city: data.city,
        });
      });
  }, [user]);

  const bad = (n) => (errors[n] ? "true" : "false");
  const errorCount = Object.values(errors).filter(Boolean).length;

  function setField(name, value) {
    setForm({ ...form, [name]: value });
    setSaved(false);
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  }

  function validate() {
    const e = {};
    if (form.title.trim().length < 5) e.title = "Le titre est obligatoire (5 caractères minimum).";
    if (form.description.trim().length < 20) e.description = "La description est obligatoire (20 caractères minimum).";
    if (!form.brand) e.brand = "Choisis une marque.";
    if (!form.model.trim()) e.model = "Indique le modèle.";
    if (!form.years.trim()) e.years = "Indique les années compatibles.";
    if (!form.price || Number(form.price) <= 0) e.price = "Indique un prix supérieur à 0.";
    if (!form.state) e.state = "Choisis l'état de la pièce.";
    if (!form.city.trim()) e.city = "Indique ta localisation.";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    setFormError("");
    setSaved(false);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setLoading(true);

    const { error } = await supabase
      .from("listings")
      .update({
        title: form.title.trim(),
        description: form.description.trim(),
        brand: form.brand,
        model: form.model.trim(),
        years: form.years.trim(),
        price: Number(form.price),
        state: form.state,
        city: form.city.trim(),
      })
      .eq("id", listingId)
      .eq("seller_id", user.id);

    if (error) {
      setFormError("Modification impossible : " + error.message);
      setLoading(false);
      return;
    }

    setSaved(true);
    setLoading(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (user === undefined) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  if (!user) {
    return (
      <main className="wrap">
        <style>{css}</style>
        <section className="card form-page" style={{ padding: 28 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Connecte-toi</h1>
          <div><Link href="/connexion" className="btn">Se connecter</Link></div>
        </section>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="wrap">
        <style>{css}</style>
        <section className="card form-page" style={{ padding: 28 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Annonce introuvable</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>
            Cette annonce n'existe pas, ou elle ne t'appartient pas.
          </p>
          <div><Link href="/mes-annonces" className="btn2">Mes annonces</Link></div>
        </section>
      </main>
    );
  }

  if (!form) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  return (
    <main className="wrap">
      <style>{css}</style>
      <form className="form-page" onSubmit={submit} noValidate>
        <Link href="/mes-annonces" className="back">← Mes annonces</Link>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Modifier l'annonce</h1>

        {saved && (
          <div className="form-ok" role="status">
            Modifications enregistrées. <Link href={`/annonces/${listingId}`} style={{ color: "#F5F1E8" }}>Voir l'annonce</Link>
          </div>
        )}

        {photos.length > 0 && (
          <div className="lb">
            Photos
            <div className="thumbs-row">
              {photos.map((p, i) => (
                <div key={p}>
                  <CardPhoto src={p} alt={`Photo ${i + 1}`} height={80} />
                </div>
              ))}
            </div>
            <span className="muted" style={{ textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body), sans-serif", fontWeight: 400 }}>
              Les photos ne sont pas encore modifiables. Pour les changer, supprime l'annonce et republie-la.
            </span>
          </div>
        )}

        <label className="lb">
          Titre
          <input className="in" aria-invalid={bad("title")} value={form.title} onChange={(e) => setField("title", e.target.value)} />
          {errors.title && <p className="field-error" role="alert">{errors.title}</p>}
        </label>

        <label className="lb">
          Description
          <textarea className="in" aria-invalid={bad("description")} rows="5" value={form.description} onChange={(e) => setField("description", e.target.value)} />
          {errors.description && <p className="field-error" role="alert">{errors.description}</p>}
        </label>

        <div className="form-row">
          <label className="lb">
            Marque
            <select className="in" aria-invalid={bad("brand")} value={form.brand} onChange={(e) => setField("brand", e.target.value)}>
              <option value="">Choisir…</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            {errors.brand && <p className="field-error" role="alert">{errors.brand}</p>}
          </label>

          <label className="lb">
            Modèle
            <input className="in" aria-invalid={bad("model")} value={form.model} onChange={(e) => setField("model", e.target.value)} />
            {errors.model && <p className="field-error" role="alert">{errors.model}</p>}
          </label>

          <label className="lb">
            Années compatibles
            <input className="in" aria-invalid={bad("years")} value={form.years} onChange={(e) => setField("years", e.target.value)} />
            {errors.years && <p className="field-error" role="alert">{errors.years}</p>}
          </label>
        </div>

        <div className="form-row">
          <label className="lb">
            Prix (€)
            <input className="in" aria-invalid={bad("price")} type="number" min="0" value={form.price} onChange={(e) => setField("price", e.target.value)} />
            {errors.price && <p className="field-error" role="alert">{errors.price}</p>}
          </label>

          <label className="lb">
            État
            <select className="in" aria-invalid={bad("state")} value={form.state} onChange={(e) => setField("state", e.target.value)}>
              <option value="">Choisir…</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.state && <p className="field-error" role="alert">{errors.state}</p>}
          </label>

          <label className="lb">
            Localisation
            <input className="in" aria-invalid={bad("city")} value={form.city} onChange={(e) => setField("city", e.target.value)} />
            {errors.city && <p className="field-error" role="alert">{errors.city}</p>}
          </label>
        </div>

        {errorCount > 0 && (
          <div className="form-alert" role="alert">
            {errorCount === 1
              ? "Il reste 1 champ à corriger (en rouge)."
              : `Il reste ${errorCount} champs à corriger (en rouge).`}
          </div>
        )}
        {formError && <div className="form-alert" role="alert">{formError}</div>}

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Enregistrement…" : "Enregistrer"}
          </button>
          <Link href="/mes-annonces" className="btn2">Annuler</Link>
        </div>
      </form>
    </main>
  );
}