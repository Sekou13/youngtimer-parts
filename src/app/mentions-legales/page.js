import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Mentions légales – Youngtimer Parts" };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" updated="décembre 2026">
      <h2>Éditeur du site</h2>
      <p>
        Le site Youngtimer Parts est édité à titre non professionnel par [Sekou Toure], personne physique.
      </p>
      <ul>
        <li>Contact : [ton email]</li>
        <li>Directeur de la publication : [Prénom Nom]</li>
      </ul>
      <p className="note">
        [ « L'éditeur est un particulier qui a choisi de rester anonyme. Conformément à la loi,
        les coordonnées de l'hébergeur ci-dessous permettent de transmettre toute notification. »]
      </p>

      <h2>Hébergement</h2>
      <ul>
        <li>
          Site web : Vercel Inc. – [adresse et site web à vérifier sur vercel.com, rubrique « Legal »]
        </li>
        <li>
          Base de données et photos : Supabase – serveurs situés dans l'Union européenne (Irlande) –
          [adresse du prestataire à vérifier sur supabase.com, rubrique « Legal »]
        </li>
      </ul>

      <h2>Rôle du site</h2>
      <p>
        Youngtimer Parts est une plateforme de mise en relation entre particuliers pour l'achat et la vente de pièces détachées de
        véhicules. Le site n'est pas partie aux ventes conclues entre membres. Chaque annonce est publiée sous la responsabilité de
        son auteur.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        La structure et le design du site sont protégés. Les photos et textes des annonces restent la propriété de leurs auteurs, qui
        autorisent le site à les afficher dans le cadre du service.
      </p>

      <h2>Signaler un contenu</h2>
      <p>
        Pour signaler une annonce, un avis ou un message illicite, écris à [ton email] en indiquant le lien concerné. Le contenu
        manifestement illicite sera retiré dans les meilleurs délais.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Le traitement de tes données est décrit dans la <a href="/confidentialite">politique de confidentialité</a>.
      </p>
    </LegalPage>
  );
}