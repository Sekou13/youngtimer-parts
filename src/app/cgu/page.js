import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Conditions d'utilisation – Youngtimer Parts" };

export default function Cgu() {
  return (
    <LegalPage title="Conditions d'utilisation" updated="décembre 2026">
      <h2>1. Objet</h2>
      <p>
        Youngtimer Parts met en relation des particuliers pour acheter et vendre des pièces détachées de véhicules. Utiliser le site
        implique d'accepter ces conditions.
      </p>

      <h2>2. Compte</h2>
      <ul>
        <li>Il faut un compte pour publier une annonce, contacter un vendeur ou laisser un avis.</li>
        <li>Les informations fournies doivent être exactes. Tu es responsable de la confidentialité de ton mot de passe.</li>
        <li>Un compte est personnel. [Le service est réservé aux personnes majeures.]</li>
      </ul>

      <h2>3. Règles de publication</h2>
      <p>Tu t'engages à publier uniquement :</p>
      <ul>
        <li>des pièces détachées dont tu es propriétaire ou que tu as le droit de vendre ;</li>
        <li>des annonces exactes, avec des photos réelles de la pièce proposée ;</li>
        <li>des contenus dont tu détiens les droits (photos, textes).</li>
      </ul>
      <p>Sont interdits : les contrefaçons, les pièces volées, les annonces trompeuses, les contenus illicites, injurieux ou discriminatoires, et le démarchage commercial abusif.</p>

      <h2>4. Transactions entre membres</h2>
      <p>
        Le site met en relation acheteurs et vendeurs, mais n'est pas partie aux ventes. Le prix, l'état de la pièce, la remise et la
        livraison se règlent entre toi et l'autre membre, sous votre responsabilité. Reste prudent : vérifie la pièce avant de
        payer et méfie-toi des demandes de paiement à l'avance non sécurisé.
      </p>
      <p>[Paiement et commission : à compléter quand ces fonctions seront ajoutées.]</p>

      <h2>5. Messages et avis</h2>
      <ul>
        <li>Les messages sont privés. Ils ne doivent pas servir à harceler ou à arnaquer.</li>
        <li>Un avis doit refléter une expérience réelle avec le vendeur et rester respectueux. Il est interdit de noter son propre profil ou de publier de faux avis.</li>
      </ul>

      <h2>6. Modération et signalement</h2>
      <p>
        Une annonce, un avis ou un compte qui ne respecte pas ces règles peut être supprimé ou suspendu. Pour signaler un contenu,
        écris à [ton email] en indiquant le lien concerné.
      </p>

      <h2>7. Suppression du compte</h2>
      <p>Tu peux supprimer ton compte à tout moment depuis <a href="/mon-compte">Mon compte</a>. Tes annonces, messages et avis sont alors supprimés.</p>

      <h2>8. Responsabilité</h2>
      <p>
        Le site est fourni tel quel, sans garantie de disponibilité permanente. Il ne peut pas être tenu responsable du contenu des
        annonces, ni des litiges entre membres, dans les limites permises par la loi.
      </p>

      <h2>9. Données personnelles</h2>
      <p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>

      <h2>10. Droit applicable</h2>
      <p>Ces conditions sont soumises au droit français. </p>
    </LegalPage>
  );
}