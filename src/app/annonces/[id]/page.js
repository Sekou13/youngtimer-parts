import Link from "next/link";
import { notFound } from "next/navigation";
import { getListing } from "../../../lib/listings";
import { supabase } from "../../../lib/supabase";
import { fmt } from "../../../data/sellers";
import Stars from "../../../components/Stars";
import CardPhoto from "../../../components/CardPhoto";
import ContactButton from "../../../components/ContactButton";

export const dynamic = "force-dynamic";

export default async function Fiche({ params }) {
  const { id } = await params;
  const l = await getListing(id);

  if (!l) notFound();

  const { data: reviews } = await supabase
    .from("reviews")
    .select("rating")
    .eq("seller_id", l.sellerId);

  const count = reviews ? reviews.length : 0;
  const average = count ? reviews.reduce((t, r) => t + r.rating, 0) / count : 0;

  return (
    <main className="wrap">
      <Link href="/annonces" className="back">← Retour aux annonces</Link>

      <div className="detail">
        <div className="detail-main">
          <CardPhoto src={l.photos[0]} alt={l.title} height={420} />
          {l.photos.length > 1 && (
            <div className="thumbs">
              {l.photos.slice(1, 4).map((p, i) => (
                <div key={p} style={{ flex: 1 }}>
                  <CardPhoto src={p} alt={`${l.title}, photo ${i + 2}`} height={90} />
                </div>
              ))}
            </div>
          )}
          <h2 style={{ fontSize: 26, marginTop: 16 }}>Description</h2>
          <p className="muted" style={{ fontSize: 16, margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
            {l.description}
          </p>
        </div>

        <aside className="card detail-side">
          <div className="ref"><span>RÉF. {l.ref}</span><span>{l.car}</span></div>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 36px)" }}>{l.title}</h1>
          <span className="price" style={{ fontSize: 30 }}>{l.price} €</span>
          <span className="stamp">État : {l.state}</span>
          <span className="muted">Compatible : {l.car} ({l.years})</span>
          <span className="muted">Localisation : {l.city}</span>
          <ContactButton listingId={l.id} sellerId={l.sellerId} />
          <button className="btn2">Ajouter aux favoris</button>

          <Link href={`/vendeurs/${encodeURIComponent(l.seller)}`} className="seller-bar">
            <span className="avatar">{l.seller[0]}</span>
            <span className="seller-info">
              <span className="seller-name">{l.seller}</span>
              {count > 0 ? (
                <span className="seller-rate">
                  <Stars value={average} size={16} />
                  <span>{fmt(average)} ({count} avis)</span>
                </span>
              ) : (
                <span className="muted">Aucun avis pour l'instant</span>
              )}
            </span>
            <span className="seller-go">Profil →</span>
          </Link>
        </aside>
      </div>
    </main>
  );
}
