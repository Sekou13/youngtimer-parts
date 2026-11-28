import Link from "next/link";
import { notFound } from "next/navigation";
import { listings } from "../../../data/listings";
import { sellers, getSeller, fmt } from "../../../data/sellers";
import Stars from "../../../components/Stars";

export default async function Vendeur({ params }) {
  const { pseudo: raw } = await params;
  const pseudo = decodeURIComponent(raw);

  if (!sellers[pseudo]) notFound();

  const seller = getSeller(pseudo);
  const items = listings.filter((l) => l.seller === pseudo);

  return (
    <main className="wrap">
      <Link href="/annonces" className="back">← Retour aux annonces</Link>

      <section className="card profile">
        <span className="avatar avatar-lg">{pseudo[0]}</span>
        <div className="profile-info">
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)" }}>{pseudo}</h1>
          <span className="muted">{seller.city} · Membre depuis {seller.since}</span>
          {seller.count > 0 ? (
            <span className="seller-rate">
              <Stars value={seller.average} size={22} />
              <span style={{ fontSize: 18, fontWeight: 600 }}>
                {fmt(seller.average)} / 5
              </span>
              <span className="muted">({seller.count} avis)</span>
            </span>
          ) : (
            <span className="muted">Aucun avis pour l'instant</span>
          )}
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ fontSize: 26 }}>Avis ({seller.count})</h2>
        {seller.count === 0 ? (
          <p className="muted">Ce vendeur n'a pas encore reçu d'avis.</p>
        ) : (
          <div className="reviews">
            {seller.reviews.map((r, i) => (
              <article className="card review" key={i}>
                <div className="review-head">
                  <Stars value={r.rating} size={16} />
                  <span className="muted">{r.author} · {r.date}</span>
                </div>
                <p style={{ margin: 0, lineHeight: 1.5 }}>{r.text}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ fontSize: 26 }}>Annonces de {pseudo} ({items.length})</h2>
        <div className="grid">
          {items.map((l) => (
            <Link className="card" href={`/annonces/${l.id}`} key={l.id}>
              <div className="ref"><span>RÉF. {l.ref}</span><span>{l.car}</span></div>
              <div className="ph" style={{ height: 140 }}>Photo</div>
              <span style={{ fontWeight: 600 }}>{l.title}</span>
              <span className="price">{l.price} €</span>
              <span className="stamp">État : {l.state}</span>
              <span className="muted">{l.city}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
