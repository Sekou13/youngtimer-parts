import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { normalize } from "../../../lib/listings";
import ReviewsSection from "../../../components/ReviewsSection";
import CardPhoto from "../../../components/CardPhoto";

export const dynamic = "force-dynamic";

const monthYear = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

export default async function Vendeur({ params }) {
  const { pseudo: raw } = await params;
  const pseudo = decodeURIComponent(raw);

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, city, created_at")
    .eq("username", pseudo)
    .maybeSingle();

  if (!profile) notFound();

  const { data: rows } = await supabase
    .from("listings")
    .select("*, profiles(username)")
    .eq("seller_id", profile.id)
    .order("created_at", { ascending: false });

  const items = (rows || []).map(normalize);

  const { data: reviewRows } = await supabase
    .from("reviews")
    .select("rating, comment, created_at, author:profiles!author_id(username)")
    .eq("seller_id", profile.id)
    .order("created_at", { ascending: false });

  const reviews = (reviewRows || []).map((r) => ({
    author: r.author?.username || "Membre",
    rating: r.rating,
    date: monthYear(r.created_at),
    text: r.comment,
  }));

  return (
    <main className="wrap">
      <Link href="/annonces" className="back">← Retour aux annonces</Link>

      <section className="card profile">
        <span className="avatar avatar-lg">{profile.username[0]}</span>
        <div className="profile-info">
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>{profile.username}</h1>
          <span className="muted">
            {profile.city ? `${profile.city} · ` : ""}Membre depuis {monthYear(profile.created_at)}
          </span>
        </div>
      </section>

      <ReviewsSection initialReviews={reviews} sellerId={profile.id} sellerName={profile.username} />

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ fontSize: 26 }}>Annonces de {profile.username} ({items.length})</h2>
        {items.length === 0 ? (
          <p className="muted" style={{ fontSize: 16 }}>Aucune annonce en ligne.</p>
        ) : (
          <div className="grid">
            {items.map((l) => (
              <Link className="card" href={`/annonces/${l.id}`} key={l.id}>
                <div className="ref"><span>RÉF. {l.ref}</span><span>{l.car}</span></div>
                <CardPhoto src={l.photos[0]} alt={l.title} />
                <span style={{ fontWeight: 600 }}>{l.title}</span>
                <span className="price">{l.price} €</span>
                <span className="stamp">État : {l.state}</span>
                <span className="muted">{l.city}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
