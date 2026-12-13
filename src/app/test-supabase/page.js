import { supabase } from "../../lib/supabase";

export const dynamic = "force-dynamic";

export default async function TestSupabase() {
  const { count, error } = await supabase
    .from("listings")
    .select("*", { count: "exact", head: true });

  return (
    <main className="wrap">
      <h1 style={{ fontSize: 36 }}>Test Supabase</h1>
      {error ? (
        <p style={{ color: "#FF4D5E", fontWeight: 600 }}>Erreur : {error.message}</p>
      ) : (
        <p>Connexion OK. Annonces dans la base : {count}</p>
      )}
    </main>
  );
}