"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

const css = `
.auth{width:100%;max-width:460px;margin:0 auto;padding:28px;display:flex;flex-direction:column;gap:18px}
.auth .in{width:100%;flex:none}
.auth .field-error{margin:0;color:#FF4D5E;font:600 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none}
.auth .in[aria-invalid="true"]{border-color:#FF4D5E;box-shadow:0 0 0 1px #FF4D5E}
.auth .form-alert{color:#FF4D5E;background:#2A1215;border:2px solid #FF4D5E;border-radius:12px;padding:12px 16px;font:700 15px var(--font-body),sans-serif}
.auth .form-ok{color:#F5F1E8;background:#1C1C1C;border:2px solid #B8B8B8;border-radius:12px;padding:12px 16px;font:600 15px var(--font-body),sans-serif}
.auth .consent{display:flex;gap:10px;align-items:flex-start;font:400 14px var(--font-body),sans-serif;text-transform:none;letter-spacing:0;line-height:1.4}
.auth .consent input{width:22px;height:22px;flex-shrink:0;margin-top:1px;accent-color:#C8102E}
.pw-wrap{position:relative}
.pw-wrap .in{padding-right:116px}
.pw-toggle{position:absolute;top:50%;right:6px;transform:translateY(-50%);min-height:40px;padding:0 12px;background:#121212;color:#F5F1E8;border:2px solid #B8B8B8;border-radius:10px;font:700 13px var(--font-title),sans-serif;text-transform:uppercase;letter-spacing:.06em;cursor:pointer}
.pw-toggle:hover{border-color:#F5F1E8}
`;

export default function AuthForm({ mode }) {
  const signup = mode === "signup";
  const router = useRouter();

  const [form, setForm] = useState({ username: "", email: "", password: "", consent: false });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const bad = (n) => (errors[n] ? "true" : "false");

  function setField(name, value) {
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  }

  function validate() {
    const e = {};
    if (signup && !/^[A-Za-z0-9_]{3,30}$/.test(form.username))
      e.username = "3 à 30 caractères : lettres, chiffres et _ uniquement.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Indique une adresse email valide.";
    if (signup && form.password.length < 8) e.password = "Le mot de passe doit faire au moins 8 caractères.";
    if (!signup && !form.password) e.password = "Indique ton mot de passe.";
    if (signup && !form.consent) e.consent = "Tu dois accepter les conditions pour créer un compte.";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    setFormError("");
    setInfo("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setLoading(true);
    const email = form.email.trim();

    if (signup) {
      const { data: taken } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", form.username)
        .maybeSingle();

      if (taken) {
        setErrors({ username: "Ce pseudo est déjà pris." });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: { data: { username: form.username } },
      });

      if (error) {
        const m = error.message || "";
        if (m.includes("already registered")) setErrors({ email: "Un compte existe déjà avec cet email." });
        else if (m.includes("Database error")) setErrors({ username: "Ce pseudo n'est pas disponible." });
        else setFormError("Inscription impossible : " + m);
        setLoading(false);
        return;
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setErrors({ email: "Un compte existe déjà avec cet email." });
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/");
        router.refresh();
      } else {
        setInfo("Compte créé. Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });

      if (error) {
        const m = error.message || "";
        if (m.includes("Email not confirmed")) setFormError("Confirme d'abord ton email (regarde ta boîte mail).");
        else if (m.includes("Invalid login")) setFormError("Email ou mot de passe incorrect.");
        else setFormError("Connexion impossible : " + m);
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    }

    setLoading(false);
  }

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <style>{css}</style>
      <h1 style={{ fontSize: "clamp(28px, 5vw, 36px)" }}>{signup ? "Créer un compte" : "Connexion"}</h1>

      {signup && (
        <label className="lb">
          Pseudo
          <input className="in" aria-invalid={bad("username")} value={form.username} onChange={(e) => setField("username", e.target.value)} placeholder="Ex : Karim_205" autoComplete="username" />
          {errors.username && <p className="field-error" role="alert">{errors.username}</p>}
        </label>
      )}

      <label className="lb">
        Email
        <input className="in" type="email" aria-invalid={bad("email")} value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="ton@email.com" autoComplete="email" />
        {errors.email && <p className="field-error" role="alert">{errors.email}</p>}
      </label>

      <label className="lb">
        Mot de passe
        <div className="pw-wrap">
          <input
            className="in"
            type={showPassword ? "text" : "password"}
            aria-invalid={bad("password")}
            value={form.password}
            onChange={(e) => setField("password", e.target.value)}
            placeholder={signup ? "8 caractères minimum" : ""}
            autoComplete={signup ? "new-password" : "current-password"}
          />
          <button
            type="button"
            className="pw-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-pressed={showPassword}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {showPassword ? "Masquer" : "Afficher"}
          </button>
        </div>
        {errors.password && <p className="field-error" role="alert">{errors.password}</p>}
      </label>

      {signup && (
        <div>
          <label className="lb consent">
            <input type="checkbox" checked={form.consent} onChange={(e) => setField("consent", e.target.checked)} />
            <span>
            J'accepte les <Link href="/cgu" style={{ color: "#F5F1E8" }}>conditions d'utilisation</Link> et la{" "}
            <Link href="/confidentialite" style={{ color: "#F5F1E8" }}>politique de confidentialité</Link>.
          </span>
          </label>
          {errors.consent && <p className="field-error" role="alert">{errors.consent}</p>}
        </div>
      )}

      {formError && <div className="form-alert" role="alert">{formError}</div>}
      {info && <div className="form-ok" role="status">{info}</div>}

      <button type="submit" className="btn" disabled={loading}>
        {loading ? "Patiente…" : signup ? "Créer mon compte" : "Me connecter"}
      </button>

      <p className="muted" style={{ margin: 0 }}>
        {signup ? (
          <>Déjà un compte ? <Link href="/connexion" style={{ color: "#F5F1E8" }}>Se connecter</Link></>
        ) : (
          <>Pas encore de compte ? <Link href="/inscription" style={{ color: "#F5F1E8" }}>Créer un compte</Link></>
        )}
      </p>
    </form>
  );
}