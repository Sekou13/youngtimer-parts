import Link from "next/link";
import { brands } from "../data/listings";
import { getListings } from "../lib/listings";
import CardPhoto from "../components/CardPhoto";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { listings: latest, error } = await getListings({ limit: 4 });

  return (
    <main className="wrap">
      <section style={{ display: "flex", flexDirection: "column", gap: 16, padding: "40px 0" }}>
        <h1 style={{ fontSize: "clamp(36px, 8vw, 60px)" }}>Les pièces pour votre youngtimer</h1>
        <p className="muted" style={{ fontSize: 16, margin: 0 }}>
          Achetez et vendez des pièces détachées pour voitures de 20 à 40 ans.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input className="in" type="search" aria-label="Rechercher une pièce" placeholder="Rechercher une pièce, un modèle" />
          <button className="btn">Rechercher</button>
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ fontSize: 26 }}>Marques populaires</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {brands.map((b) => (
            <span className="chip" key={b}>{b}</span>
          ))}
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ fontSize: 26 }}>Dernières annonces</h2>

        {error && <p style={{ color: "#FF4D5E", fontWeight: 600 }}>Erreur : {error}</p>}

        {!error && latest.length === 0 ? (
          <p className="muted" style={{ fontSize: 16 }}>
            Aucune annonce pour l'instant. <Link href="/publier" style={{ color: "#F5F1E8" }}>Publie la première</Link>.
          </p>
        ) : (
          <div className="grid">
            {latest.map((l) => (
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