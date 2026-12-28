// Importe l'état local
import { useState } from 'react';
// Importe l'allègement des images
import { optimiserImage } from '../utils/format';

// Galerie d'images : grande image, flèches de navigation, compteur et miniatures
export default function Galerie({ images, alt, initiale, ajuster = 'cover' }) {
  // Position de l'image affichée
  const [index, setIndex] = useState(0);

  // Sans image : on affiche l'initiale du nom
  if (images.length === 0) {
    return (
      <span className="carte__initiale" aria-hidden="true">
        {initiale}
      </span>
    );
  }

  // Position valide, même si la liste a rétréci entre-temps
  const courant = Math.min(index, images.length - 1);
  // Va à l'image suivante, et revient à la première après la dernière
  const suivante = () => setIndex((courant + 1) % images.length);
  // Va à l'image précédente, et passe à la dernière avant la première
  const precedente = () => setIndex((courant - 1 + images.length) % images.length);

  // Rend la galerie
  return (
    <div className="galerie">
      {/* Zone de la grande image */}
      <div className="galerie__principale">
        {/* "contain" montre une affiche en entier, "cover" remplit tout le cadre */}
        <img className={ajuster === 'contain' ? 'galerie__image galerie__image--contain' : 'galerie__image'} src={optimiserImage(images[courant], 1000)} alt={alt + ' (' + (courant + 1) + ' sur ' + images.length + ')'} />
        {/* Flèches et compteur, seulement s'il y a plusieurs images */}
        {images.length > 1 && (
          <>
            <button type="button" className="galerie__fleche galerie__fleche--gauche" onClick={precedente} aria-label="Image précédente">
              ‹
            </button>
            <button type="button" className="galerie__fleche galerie__fleche--droite" onClick={suivante} aria-label="Image suivante">
              ›
            </button>
            <span className="galerie__compteur">
              {courant + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {/* Miniatures, seulement s'il y a plusieurs images */}
      {images.length > 1 && (
        <ul className="galerie__miniatures">
          {images.map((adresse, i) => (
            <li key={adresse + i}>
              <button type="button" className="galerie__miniature" aria-label={"Voir l'image " + (i + 1)} aria-current={i === courant} onClick={() => setIndex(i)}>
                <img src={optimiserImage(adresse, 160)} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
