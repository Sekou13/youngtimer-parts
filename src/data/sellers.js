export const sellers = {
  Karim_205: {
    city: "Marseille, FR",
    since: "Mars 2025",
    reviews: [
      { author: "Julien_M", rating: 5, date: "Octobre 2026", text: "Pièce conforme à la description, envoi rapide et bien emballé." },
      { author: "Sophie_R", rating: 4, date: "Août 2026", text: "Bon vendeur, réponse rapide. Petit retard sur la livraison." },
      { author: "Marc_E30", rating: 5, date: "Juin 2026", text: "Très sérieux, je recommande." },
    ],
  },
  Marc_E30: {
    city: "Lyon, FR",
    since: "Janvier 2024",
    reviews: [
      { author: "Karim_205", rating: 5, date: "Septembre 2026", text: "Volant exactement comme sur les photos. Parfait." },
      { author: "Emma_V", rating: 3, date: "Mai 2026", text: "Pièce correcte mais l'emballage était léger." },
    ],
  },
  Lucas_R5: {
    city: "Liège, BE",
    since: "Juillet 2025",
    reviews: [
      { author: "Hugo_T", rating: 4, date: "Novembre 2026", text: "Compteur fonctionnel, vendeur agréable." },
    ],
  },
  Anna_W201: {
    city: "Genève, CH",
    since: "Février 2023",
    reviews: [
      { author: "Paul_190", rating: 5, date: "Octobre 2026", text: "Vendeuse passionnée, pièce nickel." },
      { author: "Lucas_R5", rating: 5, date: "Avril 2026", text: "Rien à redire, transaction simple." },
      { author: "Jonas_GTI", rating: 4, date: "Mars 2026", text: "Bonne communication." },
      { author: "Sophie_R", rating: 5, date: "Janvier 2026", text: "Je rachèterai sans hésiter." },
    ],
  },
  Jonas_GTI: {
    city: "Stuttgart, DE",
    since: "Mai 2025",
    reviews: [
      { author: "Marc_E30", rating: 2, date: "Septembre 2026", text: "Jantes plus abîmées que sur les photos." },
      { author: "Anna_W201", rating: 4, date: "Juillet 2026", text: "Livraison rapide, jantes correctes." },
    ],
  },
  Luc_BX: {
    city: "Bruxelles, BE",
    since: "Novembre 2026",
    reviews: [],
  },
};

export function getSeller(pseudo) {
  const s = sellers[pseudo] || { city: "", since: "", reviews: [] };
  const count = s.reviews.length;
  const average = count ? s.reviews.reduce((t, r) => t + r.rating, 0) / count : 0;
  return { pseudo, ...s, count, average };
}

export function fmt(n) {
  return n.toFixed(1).replace(".", ",");
}