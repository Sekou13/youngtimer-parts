"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function ContactButton({ listingId, sellerId }) {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function contact() {
    setError("");
    setLoading(true);

    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .eq("listing_id", listingId)
      .eq("buyer_id", user.id)
      .maybeSingle();

    if (existing) {
      router.push(`/messages/${existing.id}`);
      return;
    }

    const { data, error: insertError } = await supabase
      .from("conversations")
      .insert({ listing_id: listingId, buyer_id: user.id, seller_id: sellerId })
      .select("id")
      .single();

    if (insertError) {
      setError("Impossible d'ouvrir la conversation : " + insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/messages/${data.id}`);
  }

  if (user === undefined) {
    return <button className="btn" disabled>Contacter le vendeur</button>;
  }

  if (!user) {
    return <Link href="/connexion" className="btn">Contacter le vendeur</Link>;
  }

  if (user.id === sellerId) {
    return <p className="muted" style={{ margin: 0 }}>C'est ton annonce.</p>;
  }

  return (
    <>
      <button className="btn" onClick={contact} disabled={loading}>
        {loading ? "Ouverture…" : "Contacter le vendeur"}
      </button>
      {error && <p style={{ margin: 0, color: "#FF4D5E", fontWeight: 600, fontSize: 14 }} role="alert">{error}</p>}
    </>
  );
}
