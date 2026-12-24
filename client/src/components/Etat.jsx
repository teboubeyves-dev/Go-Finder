// Message affiché pendant le chargement de données
export function Chargement({ texte = 'Chargement…' }) {
  // role="status" prévient les lecteurs d'écran qu'un état change
  return (
    <p className="etat" role="status">
      {/* Texte du chargement */}
      {texte}
    </p>
  );
}

// Message affiché quand une requête échoue
export function MessageErreur({ message }) {
  // Sans message, rien n'est affiché
  if (!message) return null;
  // role="alert" annonce l'erreur immédiatement aux lecteurs d'écran
  return (
    <p className="etat etat--erreur" role="alert">
      {/* Texte de l'erreur */}
      {message}
    </p>
  );
}

// Message affiché quand une liste est vide
export function Vide({ texte }) {
  // Simple paragraphe d'information
  return <p className="etat">{texte}</p>;
}
