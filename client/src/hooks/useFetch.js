// Importe les outils React : état et effet
import { useEffect, useState } from 'react';
// Importe la fonction qui transforme une erreur en message
import { extraireErreur } from '../services/api';

// Hook : exécute une fonction asynchrone et suit son état (données, chargement, erreur)
export default function useFetch(fonction, dependances) {
  // Données reçues
  const [data, setData] = useState(null);
  // true pendant le chargement
  const [loading, setLoading] = useState(true);
  // Message d'erreur éventuel
  const [error, setError] = useState('');
  // Compteur incrémenté pour forcer un rechargement
  const [version, setVersion] = useState(0);

  // Relance la requête quand une dépendance change ou quand on appelle recharger()
  useEffect(() => {
    // Sert à ignorer la réponse si le composant a disparu entre-temps
    let annule = false;
    // Début du chargement
    setLoading(true);
    // Efface l'erreur précédente
    setError('');
    // Exécute la fonction
    fonction()
      // Succès : mémorise les données
      .then((resultat) => {
        if (!annule) setData(resultat);
      })
      // Échec : mémorise le message d'erreur
      .catch((erreur) => {
        if (!annule) setError(extraireErreur(erreur));
      })
      // Dans tous les cas : fin du chargement
      .finally(() => {
        if (!annule) setLoading(false);
      });
    // Nettoyage : marque la requête comme annulée
    return () => {
      annule = true;
    };
  }, [...dependances, version]);

  // Fonction qui relance la requête
  const recharger = () => setVersion((v) => v + 1);

  // Renvoie l'état et la fonction de rechargement
  return { data, loading, error, recharger };
}
