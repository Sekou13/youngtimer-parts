"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { brands, states } from "../../data/listings";
import { supabase } from "../../lib/supabase";

const MAX_PHOTOS = 6;
const MAX_MB = 5;
const BUCKET = "listing-photos";
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

const empty = {
  title: "",
  description: "",
  brand: "",
  model: "",
  years: "",
  price: "",
  state: "",
  city: "",
};

const css = `
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.form-page{width:100%;max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:20px}
.form-page .in{width:100%;flex:none}
.form-page textarea.in{resize:vertical}
.form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}

.dropzone{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:220px;padding:20px;text-align:center;cursor:pointer;background:#1C1C1C;border:2px dashed #B8B8B8;border-radius:16px;font:400 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none;color:#F5F1E8}
.dropzone:hover,.dropzone:focus-within{border-color:#F5F1E8;background:#262626}
.dz-title{font:700 20px var(--font-title),sans-serif;text-transform:uppercase;letter-spacing:.05em}
.dropzone.invalid{border-color:#FF4D5E;color:#FF4D5E}

.photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px}
.photo-item{position:relative;aspect-ratio:1/1}
.photo-item img{display:block;width:100%;height:100%;object-fit:cover;border:1px solid #4A4A4A;border-radius:14px}
.photo-tag{position:absolute;left:8px;bottom:8px;background:#C8102E;color:#fff;border-radius:6px;padding:2px 8px;font:600 12px var(--font-mono),monospace;text-transform:none;letter-spacing:0}
.photo-del{position:absolute;top:6px;right:6px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:#121212;color:#F5F1E8;border:2px solid #F5F1E8;border-radius:50%;font-size:22px;line-height:1;cursor:pointer}
.photo-del:hover{background:#C8102E}
.photo-add{aspect-ratio:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;background:#1C1C1C;border:2px dashed #B8B8B8;border-radius:14px;font:600 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none;color:#F5F1E8}
.photo-add:hover,.photo-add:focus-within{border-color:#F5F1E8;background:#262626}

.field-error{margin:0;color:#FF4D5E;font:600 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none}
.form-page .in[aria-invalid="true"]{border-color:#FF4D5E;box-shadow:0 0 0 1px #FF4D5E}
.form-alert{color:#FF4D5E;background:#2A1215;border:2px solid #FF4D5E;border-radius:12px;padding:12px 16px;font:700 15px var(--font-body),sans-serif}

@media (max-width: 640px){
  .photos{grid-template-columns:repeat(auto-fill,minmax(100px,1fr))}
}
`;

function PlusIcon({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function Publier() {
  const [user, setUser] = useState(undefined);
  const [form, setForm] = useState(empty);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [publishedId, setPublishedId] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const errorCount = Object.values(errors).filter(Boolean).length;
  const bad = (name) => (errors[name] ? "true" : "false");

  function setField(name, value) {
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  }

  function addPhotos(e) {
    const chosen = Array.from(e.target.files);
    const next = [...photos];
    const problems = [];

    for (const file of chosen) {
      if (!EXT[file.type]) {
        problems.push(`« ${file.name} » : formats acceptés JPG, PNG ou WebP.`);
      } else if (file.size > MAX_MB * 1024 * 1024) {
        problems.push(`« ${file.name} » dépasse ${MAX_MB} Mo.`);
      } else if (next.length >= MAX_PHOTOS) {
        problems.push(`Maximum ${MAX_PHOTOS} photos.`);
        break;
      } else {
        next.push({ file, url: URL.createObjectURL(file) });
      }
    }

    setPhotos(next);
    setErrors({ ...errors, photos: problems[0] || "" });
    e.target.value = "";
  }

  function removePhoto(index) {
    setPhotos(photos.filter((_, i) => i !== index));
  }

  function validate() {
    const e = {};
    if (photos.length === 0) e.photos = "Ajoute au moins une photo.";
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
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setLoading(true);

    const paths = [];
    const urls = [];

    for (let i = 0; i < photos.length; i++) {
      const file = photos[i].file;
      const path = `${user.id}/${Date.now()}-${i}.${EXT[file.type]}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });

      if (error) {
        if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
        setFormError("L'envoi d'une photo a échoué : " + error.message);
        setLoading(false);
        return;
      }

      paths.push(path);
      urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    }

    const { data, error } = await supabase
      .from("listings")
      .insert({
        seller_id: user.id,
        title: form.title.trim(),
        description: form.description.trim(),
        brand: form.brand,
        model: form.model.trim(),
        years: form.years.trim(),
        price: Number(form.price),
        state: form.state,
        city: form.city.trim(),
        photos: urls,
      })
      .select("id")
      .single();

    if (error) {
      await supabase.storage.from(BUCKET).remove(paths);
      setFormError("L'annonce n'a pas pu être enregistrée : " + error.message);
      setLoading(false);
      return;
    }

    setPublishedId(data.id);
    setLoading(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function again() {
    setForm(empty);
    setPhotos([]);
    setErrors({});
    setFormError("");
    setPublishedId(null);
  }

  const fileInput = (
    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={addPhotos} />
  );

  if (user === undefined) {
    return (
      <main className="wrap">
        <p className="muted">Chargement…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="wrap">
        <style>{css}</style>
        <section className="card form-page" style={{ padding: 28, gap: 16 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Connecte-toi pour publier</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>
            Il faut un compte pour publier une annonce.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/connexion" className="btn">Se connecter</Link>
            <Link href="/inscription" className="btn2">Créer un compte</Link>
          </div>
        </section>
      </main>
    );
  }

  if (publishedId) {
    return (
      <main className="wrap">
        <style>{css}</style>
        <section className="card form-page" style={{ padding: 28, gap: 16 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Annonce publiée</h1>
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            « {form.title} » à {form.price} € est enregistrée.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn" onClick={again}>Publier une autre annonce</button>
            <Link href="/annonces" className="btn2">Voir les annonces</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="wrap">
      <style>{css}</style>
      <form className="form-page" onSubmit={submit} noValidate>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Publier une annonce</h1>

        <div className="lb">
          Photos ({photos.length}/{MAX_PHOTOS})

          {photos.length === 0 ? (
            <label className={errors.photos ? "dropzone invalid" : "dropzone"}>
              {fileInput}
              <PlusIcon size={44} />
              <span className="dz-title">Ajouter des photos</span>
              <span className="muted">JPG, PNG ou WebP, {MAX_MB} Mo maximum par photo</span>
            </label>
          ) : (
            <div className="photos">
              {photos.map((p, i) => (
                <div className="photo-item" key={p.url}>
                  <img src={p.url} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span className="photo-tag">Principale</span>}
                  <button
                    type="button"
                    className="photo-del"
                    aria-label={`Supprimer la photo ${i + 1}`}
                    onClick={() => removePhoto(i)}
                  >
                    ×
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && (
                <label className="photo-add">
                  {fileInput}
                  <PlusIcon size={32} />
                  <span>Ajouter</span>
                </label>
              )}
            </div>
          )}

          {errors.photos && <p className="field-error" role="alert">{errors.photos}</p>}
        </div>

        <label className="lb">
          Titre
          <input className="in" aria-invalid={bad("title")} value={form.title} onChange={(e) => setField("title", e.target.value)} placeholder="Ex : Phare avant droit" />
          {errors.title && <p className="field-error" role="alert">{errors.title}</p>}
        </label>

        <label className="lb">
          Description
          <textarea className="in" aria-invalid={bad("description")} rows="5" value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="État, références, compatibilité, défauts éventuels…" />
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
            <input className="in" aria-invalid={bad("model")} value={form.model} onChange={(e) => setField("model", e.target.value)} placeholder="Ex : 205 GTI" />
            {errors.model && <p className="field-error" role="alert">{errors.model}</p>}
          </label>

          <label className="lb">
            Années compatibles
            <input className="in" aria-invalid={bad("years")} value={form.years} onChange={(e) => setField("years", e.target.value)} placeholder="Ex : 1986-1994" />
            {errors.years && <p className="field-error" role="alert">{errors.years}</p>}
          </label>
        </div>

        <div className="form-row">
          <label className="lb">
            Prix (€)
            <input className="in" aria-invalid={bad("price")} type="number" min="0" value={form.price} onChange={(e) => setField("price", e.target.value)} placeholder="Ex : 85" />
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
            <input className="in" aria-invalid={bad("city")} value={form.city} onChange={(e) => setField("city", e.target.value)} placeholder="Ex : Lyon, FR" />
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
            {loading ? "Publication…" : "Publier"}
          </button>
          <Link href="/annonces" className="btn2">Annuler</Link>
        </div>
      </form>
    </main>
  );
}