// Importe la lecture de l'identifiant dans l'adresse et les liens
import { Link, useParams } from 'react-router-dom';
// Importe le contenu détaillé, partagé avec la fenêtre de détail
import LieuContenu from '../components/LieuContenu';

// Page dédiée à un lieu (adresse partageable)
export default function LieuDetail() {
  // Lit l'identifiant dans l'adresse (/lieux/:id)
  const { id } = useParams();
  // Rend la page
  return (
    <div className="conteneur section">
      {/* Lien de retour */}
      <p>
        <Link className="lien-pastille" to="/lieux">
          Retour aux lieux
        </Link>
      </p>
      {/* Contenu détaillé */}
      <LieuContenu id={id} />
    </div>
  );
}
