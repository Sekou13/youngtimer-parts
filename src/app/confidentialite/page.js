import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Politique de confidentialité – Youngtimer Parts" };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="décembre 2026">
      <p>
        Cette page explique quelles données personnelles Youngtimer Parts collecte, pourquoi, combien de temps, et quels sont tes
        droits.
      </p>

      <h2>Responsable du traitement</h2>
      <p>[Prénom Nom], contact : [ton email].</p>

      <h2>Données collectées</h2>
      <ul>
        <li>Compte : adresse email, pseudo, ville (facultative). Le mot de passe est stocké sous forme protégée (haché), jamais en clair.</li>
        <li>Annonces : titre, description, prix, localisation, photos.</li>
        <li>Messages privés échangés entre un acheteur et un vendeur.</li>
        <li>Avis laissés sur les vendeurs.</li>
        <li>Données techniques de connexion nécessaires au fonctionnement et à la sécurité du site.</li>
      </ul>

      <h2>Pourquoi, et sur quelle base légale</h2>
      <ul>
        <li>Créer et gérer ton compte, publier tes annonces, permettre les échanges : exécution du service que tu demandes.</li>
        <li>Sécuriser le site, prévenir les fraudes et les abus : intérêt légitime.</li>
        <li>Répondre à tes demandes et aux obligations légales : obligation légale.</li>
      </ul>
      <p>Aucune donnée n'est vendue. Aucune publicité ciblée n'est affichée.</p>

      <h2>Qui voit quoi</h2>
      <ul>
        <li>Public : ton pseudo, ta ville si tu l'as indiquée, tes annonces et les avis que tu reçois ou publies.</li>
        <li>Privé : ton email et tes messages. Seuls toi et ton interlocuteur lisez tes messages.</li>
      </ul>

      <h2>Prestataires et transferts hors Union européenne</h2>
      <p>
        Le site fait appel à Vercel (hébergement du site) et Supabase (base de données, comptes et photos, serveurs situés en
        Irlande). Ces prestataires sont des sociétés américaines : [vérifie sur leurs pages « Legal / DPA » les garanties
        utilisées pour les transferts, par exemple le Data Privacy Framework ou les clauses contractuelles types, et indique-les
        ici].
      </p>

      <h2>Cookies et stockage dans ton navigateur</h2>
      <p>
        Le site utilise uniquement le stockage nécessaire à ta connexion (maintenir ta session ouverte). Il n'y a ni cookie
        publicitaire ni mesure d'audience. Ce stockage étant indispensable au fonctionnement, il ne demande pas de consentement.
        Si cela change, un bandeau te demandera ton accord.
      </p>

      <h2>Durée de conservation</h2>
      <ul>
        <li>Compte, annonces, messages et avis : conservés tant que ton compte existe.</li>
        <li>Si tu supprimes ton compte, ces données sont supprimées. Des sauvegardes techniques peuvent subsister [durée à préciser selon ton hébergeur].</li>
        <li>[Compte inactif : durée de conservation à définir, par exemple suppression après X mois d'inactivité.]</li>
      </ul>

      <h2>Tes droits</h2>
      <p>Tu peux demander l'accès à tes données, leur rectification, leur effacement, leur portabilité, la limitation du traitement et t'opposer à un traitement.</p>
      <ul>
        <li>Modifier tes informations ou supprimer ton compte : page <a href="/mon-compte">Mon compte</a>.</li>
        <li>Toute autre demande : [ton email].</li>
        <li>
          Si tu estimes que tes droits ne sont pas respectés, tu peux saisir la CNIL :{" "}
          <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">cnil.fr</a>.
        </li>
      </ul>

      <h2>Modifications</h2>
      <p>Cette politique peut évoluer. La date de dernière mise à jour figure en haut de la page.</p>
    </LegalPage>
  );
}