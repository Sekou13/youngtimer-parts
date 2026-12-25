"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

const BUCKET = "listing-photos";

const css = `
.acc{width:100%;max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:24px}
.acc-card{padding:24px;gap:16px}
.acc .in{width:100%;flex:none}
.acc .field-error{margin:0;color:#FF4D5E;font:600 14px var(--font-body),sans-serif;letter-spacing:0;text-transform:none}
.acc .in[aria-invalid="true"]{border-color:#FF4D5E;box-shadow:0 0 0 1px #FF4D5E}
.acc .form-alert{color:#FF4D5E;background:#2A1215;border:2px solid #FF4D5E;border-radius:12px;padding:12px 16px;font:700 15px var(--font-body),sans-serif}
.acc .form-ok{color:#F5F1E8;background:#1C1C1C;border:2px solid #B8B8B8;border-radius:12px;padding:12px 16px;font:600 15px var(--font-body),sans-serif}
.acc .btn-danger{background:#2A1215;color:#FF4D5E;border:2px solid #FF4D5E;border-radius:12px;padding:10px 18px;min-height:44px;font:700 15px var(--font-title),sans-serif;text-transform:uppercase;letter-spacing:.06em;cursor:pointer}
.acc .btn-danger:hover:not(:disabled){background:#FF4D5E;color:#121212}
.acc .btn-danger:disabled{opacity:.5;cursor:not-allowed}
.acc .danger{border-color:#FF4D5E}
`;

export default function MonCompte() {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState({ username: "", city: "" });
  const [loaded, setLoaded] = useState(false);

  const [pErrors, setPErrors] = useState({});
  const [pMsg, setPMsg] = useState("");
  const [pErr, setPErr] = useState("");
  const [pLoading, setPLoading] = useState(false);

  const [pwd, setPwd] = useState({ next: "", confirm: "" });
  const [wErrors, setWErrors] = useState({});
  const [wMsg, setWMsg] = useState("");
  const [wErr, setWErr] = useState("");
  const [wLoading, setWLoading] = useState(false);

  const [confirmText, setConfirmText] = useState("");
  const [dErr, setDErr] = useState("");
  const [dLoading, setDLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("username, city")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) setProfile({ username: data.username || "", city: data.city || "" });
        setLoaded(true);
      });
  }, [user]);

  async function saveProfile(ev) {
    ev.preventDefault();
    setPMsg("");
    setPErr("");

    const e = {};
    if (!/^[A-Za-z0-9_]{3,30}$/.test(profile.username))
      e.username = "3 à 30 caractères : lettres, chiffres et _ uniquement.";
    if (profile.city.length > 80) e.city = "80 caractères maximum.";
    setPErrors(e);
    if (Object.keys(e).length) return;

    setPLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({ username: profile.username, city: profile.city.trim() || null })
      .eq("id", user.id);

    if (error) {
      if (error.code === "23505") setPErrors({ username: "Ce pseudo est déjà pris." });
      else setPErr("Modification impossible : " + error.message);
      setPLoading(false);
      return;
    }

    setPMsg("Profil enregistré.");
    setPLoading(false);
    router.refresh();
  }

  async function savePassword(ev) {
    ev.preventDefault();
    setWMsg("");
    setWErr("");

    const e = {};
    if (pwd.next.length < 8) e.next = "Le mot de passe doit faire au moins 8 caractères.";
    if (pwd.confirm !== pwd.next) e.confirm = "Les deux mots de passe ne sont pas identiques.";
    setWErrors(e);
    if (Object.keys(e).length) return;

    setWLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwd.next });

    if (error) {
      setWErr("Changement impossible : " + error.message);
      setWLoading(false);
      return;
    }

    setPwd({ next: "", confirm: "" });
    setWMsg("Mot de passe modifié.");
    setWLoading(false);
  }

  async function deleteAccount() {
    setDErr("");
    setDLoading(true);

    const { data: files } = await supabase.storage.from(BUCKET).list(user.id, { limit: 1000 });
    if (files && files.length) {
      await supabase.storage.from(BUCKET).remove(files.map((f) => `${user.id}/${f.name}`));
    }

    const { error } = await supabase.rpc("delete_my_account");

    if (error) {
      setDErr("Suppression impossible : " + error.message);
      setDLoading(false);
      return;
    }

    try {
      await supabase.auth.signOut();
    } catch (e) {}
    router.push("/");
    router.refresh();
  }

  if (user === undefined) {
    return <main className="wrap"><p className="muted">Chargement…</p></main>;
  }

  if (!user) {
    return (
      <main className="wrap">
        <style>{css}</style>
        <section className="card acc acc-card">
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Mon compte</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>Connecte-toi pour gérer ton compte.</p>
          <div><Link href="/connexion" className="btn">Se connecter</Link></div>
        </section>
      </main>
    );
  }

  return (
    <main className="wrap">
      <style>{css}</style>
      <div className="acc">
        <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>Mon compte</h1>

        <form className="card acc-card" onSubmit={saveProfile} noValidate>
          <h2 style={{ fontSize: 24 }}>Mon profil</h2>

          <div className="lb">
            Email
            <span style={{ textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-mono), monospace", fontWeight: 400, fontSize: 15 }}>
              {user.email}
            </span>
          </div>

          <label className="lb">
            Pseudo
            <input
              className="in"
              aria-invalid={pErrors.username ? "true" : "false"}
              value={profile.username}
              onChange={(e) => { setProfile({ ...profile, username: e.target.value }); setPErrors({}); setPMsg(""); }}
              disabled={!loaded}
            />
            {pErrors.username && <p className="field-error" role="alert">{pErrors.username}</p>}
          </label>

          <label className="lb">
            Ville
            <input
              className="in"
              aria-invalid={pErrors.city ? "true" : "false"}
              value={profile.city}
              onChange={(e) => { setProfile({ ...profile, city: e.target.value }); setPErrors({}); setPMsg(""); }}
              placeholder="Ex : Lyon, FR"
              disabled={!loaded}
            />
            {pErrors.city && <p className="field-error" role="alert">{pErrors.city}</p>}
          </label>

          {pErr && <div className="form-alert" role="alert">{pErr}</div>}
          {pMsg && <div className="form-ok" role="status">{pMsg}</div>}

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="submit" className="btn" disabled={pLoading || !loaded}>
              {pLoading ? "Enregistrement…" : "Enregistrer"}
            </button>
            <Link href={`/vendeurs/${profile.username}`} className="btn2">Voir mon profil public</Link>
          </div>
        </form>

        <form className="card acc-card" onSubmit={savePassword} noValidate>
          <h2 style={{ fontSize: 24 }}>Mot de passe</h2>

          <label className="lb">
            Nouveau mot de passe
            <input
              className="in"
              type="password"
              autoComplete="new-password"
              aria-invalid={wErrors.next ? "true" : "false"}
              value={pwd.next}
              onChange={(e) => { setPwd({ ...pwd, next: e.target.value }); setWErrors({}); setWMsg(""); }}
              placeholder="8 caractères minimum"
            />
            {wErrors.next && <p className="field-error" role="alert">{wErrors.next}</p>}
          </label>

          <label className="lb">
            Confirme le mot de passe
            <input
              className="in"
              type="password"
              autoComplete="new-password"
              aria-invalid={wErrors.confirm ? "true" : "false"}
              value={pwd.confirm}
              onChange={(e) => { setPwd({ ...pwd, confirm: e.target.value }); setWErrors({}); setWMsg(""); }}
            />
            {wErrors.confirm && <p className="field-error" role="alert">{wErrors.confirm}</p>}
          </label>

          {wErr && <div className="form-alert" role="alert">{wErr}</div>}
          {wMsg && <div className="form-ok" role="status">{wMsg}</div>}

          <div>
            <button type="submit" className="btn2" disabled={wLoading}>
              {wLoading ? "Modification…" : "Changer le mot de passe"}
            </button>
          </div>
        </form>

        <section className="card acc-card danger">
          <h2 style={{ fontSize: 24, color: "#FF4D5E" }}>Supprimer mon compte</h2>
          <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
            Cette action est définitive. Ton profil, tes annonces, tes photos, tes messages et tes avis seront supprimés.
          </p>

          <label className="lb">
            Pour confirmer, tape SUPPRIMER
            <input
              className="in"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoComplete="off"
            />
          </label>

          {dErr && <div className="form-alert" role="alert">{dErr}</div>}

          <div>
            <button
              type="button"
              className="btn-danger"
              onClick={deleteAccount}
              disabled={confirmText !== "SUPPRIMER" || dLoading}
            >
              {dLoading ? "Suppression…" : "Supprimer définitivement mon compte"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}