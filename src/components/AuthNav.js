"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

export default function AuthNav() {
  const [user, setUser] = useState(undefined);
  const [username, setUsername] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setUsername("");
      return;
    }
    supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single()
      .then(({ data }) => setUsername(data?.username || ""));
  }, [user]);

  if (user === undefined) return null;

  if (!user) return <Link href="/connexion">Connexion</Link>;

  return (
    <>
      <Link href="/mes-annonces">Mes annonces</Link>
      <Link href="/messages">Messages</Link>
      <Link href="/mon-compte" style={{ color: "#F04A60" }}>{username}</Link>
      <button
        onClick={() => supabase.auth.signOut()}
        style={{
          background: "none",
          border: 0,
          padding: 0,
          color: "#F5F1E8",
          font: "inherit",
          textTransform: "inherit",
          letterSpacing: "inherit",
          cursor: "pointer",
        }}
      >
        Déconnexion
      </button>
    </>
  );
}