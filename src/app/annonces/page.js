"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { brands, states } from "../../data/listings";
import { getListings } from "../../lib/listings";
import CardPhoto from "../../components/CardPhoto";

export default function Annonces() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [brand, setBrand] = useState("");
  const [state, setState] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("recent");

  useEffect(() => {
    getListings().then(({ listings, error }) => {
      setAll(listings);
      setLoadError(error);
      setLoading(false);
    });
  }, []);

  const results = all
    .filter((l) => {
      if (brand && l.brand !== brand) return false;
      if (state && l.state !== state) return false;
      if (maxPrice && l.price > Number(maxPrice)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "asc") return a.price - b.price;
      if (sort === "desc") return b.price - a.price;
      return b.id - a.id;
    });

  function reset() {
    setBrand("");
    setState("");
    setMaxPrice("");
    setSort("recent");
  }

  return (
    <main className="wrap">
      <div className="list">
        <aside className="card side">
          <h2 style={{ fontSize: 22 }}>Filtres</h2>

          <label className="lb">
            Marque
            <select className="in" value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">Toutes</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </label>

          <label className="lb">
            État
            <select className="in" value={state} onChange={(e) => setState(e.target.value)}>
              <option value="">Tous</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="lb">
            Prix max (€)
            <input
              className="in"
              type="number"
              min="0"
              placeholder="Ex : 200"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </label>

          <button className="btn2" onClick={reset}>Réinitialiser</button>
        </aside>

        <section style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "clamp(28px, 6vw, 40px)" }}>
              {loading ? "Chargement…" : `${results.length} annonce${results.length > 1 ? "s" : ""}`}
            </h1>
            <label className="lb" style={{ minWidth: 200 }}>
              Trier par
              <select className="in" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recent">Plus récentes</option>
                <option value="asc">Prix croissant</option>
                <option value="desc">Prix décroissant</option>
              </select>
            </label>
          </div>

          {loadError && <p style={{ color: "#FF4D5E", fontWeight: 600 }}>Erreur : {loadError}</p>}

          {!loading && !loadError && results.length === 0 ? (
            <p className="muted" style={{ fontSize: 16 }}>
              {all.length === 0 ? (
                <>Aucune annonce pour l'instant. <Link href="/publier" style={{ color: "#F5F1E8" }}>Publie la première</Link>.</>
              ) : (
                "Aucune annonce ne correspond à ces filtres."
              )}
            </p>
          ) : (
            <div className="grid">
              {results.map((l) => (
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
      </div>
    </main>
  );
}