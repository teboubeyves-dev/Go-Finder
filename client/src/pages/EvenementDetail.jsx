// Importe la lecture de l'identifiant dans l'adresse et les liens
import { Link, useParams } from 'react-router-dom';
// Importe le contenu détaillé, partagé avec la fenêtre de détail
import EvenementContenu from '../components/EvenementContenu';

// Page dédiée à un événement (adresse partageable)
export default function EvenementDetail() {
  // Lit l'identifiant dans l'adresse (/evenements/:id)
  const { id } = useParams();
  // Rend la page
  return (
    <div className="conteneur section">
      {/* Lien de retour */}
      <p>
        <Link className="lien-pastille" to="/evenements">
          Retour aux événements
        </Link>
      </p>
      {/* Contenu détaillé */}
      <EvenementContenu id={id} />
    </div>
  );
}
