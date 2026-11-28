const brands = ["Peugeot", "Renault", "BMW", "Mercedes", "Volkswagen", "Citroën"];

const listings = [
  { id: 1, ref: "0001", car: "Peugeot 205 GTI", title: "Phare avant droit", price: 85, state: "Bon", city: "Marseille, FR" },
  { id: 2, ref: "0002", car: "BMW E30", title: "Volant sport d'origine", price: 190, state: "Très bon", city: "Lyon, FR" },
  { id: 3, ref: "0003", car: "Renault 5 Turbo", title: "Compteur complet", price: 240, state: "Correct", city: "Liège, BE" },
  { id: 4, ref: "0004", car: "Mercedes 190E", title: "Rétroviseur gauche", price: 70, state: "Bon", city: "Genève, CH" },
];

export default function Home() {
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
        <div className="grid">
          {listings.map((l) => (
            <article className="card" key={l.id}>
              <div className="ref"><span>RÉF. {l.ref}</span><span>{l.car}</span></div>
              <div className="ph" style={{ height: 140 }}>Photo</div>
              <span style={{ fontWeight: 600 }}>{l.title}</span>
              <span className="price">{l.price} €</span>
              <span className="stamp">État : {l.state}</span>
              <span className="muted">{l.city}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}