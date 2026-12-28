// Importe l'état local
import { useState } from 'react';
// Importe les liens
import { Link } from 'react-router-dom';
// Importe l'appel API et l'extraction d'erreur
import { soumettreEvenement } from '../services/evenements.service';
import { extraireErreur } from '../services/api';
// Importe les utilitaires et composants
import { sansVides, validerEvenement } from '../utils/validators';
import { versIso } from '../utils/format';
import Champ from '../components/Champ';
import ChampImage from '../components/ChampImage';
import ChampImages from '../components/ChampImages';
import { MessageErreur } from '../components/Etat';

// Valeurs initiales du formulaire (toutes vides)
const VIDE = { titre: '', description: '', dateDebut: '', dateFin: '', lieuNom: '', adresse: '', quartier: '', photo: '', photos: [], prix: '', lienBilletterie: '' };

// Page de soumission d'un événement (réservée aux utilisateurs connectés)
export default function SoumettreEvenement() {
  // Valeurs du formulaire
  const [valeurs, setValeurs] = useState(VIDE);
  // Erreurs de validation par champ
  const [erreurs, setErreurs] = useState({});
  // Erreur renvoyée par le serveur
  const [erreurServeur, setErreurServeur] = useState('');
  // true pendant l'envoi
  const [envoi, setEnvoi] = useState(false);
  // true une fois l'événement envoyé
  const [envoye, setEnvoye] = useState(false);

  // Met à jour le champ modifié
  const modifier = (e) => setValeurs({ ...valeurs, [e.target.name]: e.target.value });

  // Envoie le formulaire
  async function soumettre(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface l'erreur serveur précédente
    setErreurServeur('');
    // Valide les champs
    const problemes = validerEvenement(valeurs);
    // Affiche les erreurs
    setErreurs(problemes);
    // Stoppe s'il y a des erreurs
    if (Object.keys(problemes).length > 0) return;
    // Bloque le bouton
    setEnvoi(true);
    try {
      // Prépare les données : textes nettoyés, dates en format ISO, champs vides retirés
      const donnees = sansVides({
        titre: valeurs.titre.trim(),
        description: valeurs.description.trim(),
        dateDebut: versIso(valeurs.dateDebut),
        dateFin: valeurs.dateFin ? versIso(valeurs.dateFin) : '',
        lieuNom: valeurs.lieuNom.trim(),
        adresse: valeurs.adresse.trim(),
        quartier: valeurs.quartier.trim(),
        photo: valeurs.photo.trim(),
        photos: valeurs.photos,
        prix: valeurs.prix.trim(),
        lienBilletterie: valeurs.lienBilletterie.trim(),
      });
      // Envoie à l'API
      await soumettreEvenement(donnees);
      // Affiche la confirmation
      setEnvoye(true);
    } catch (erreur) {
      // Affiche le message du serveur
      setErreurServeur(extraireErreur(erreur));
    } finally {
      // Débloque le bouton
      setEnvoi(false);
    }
  }

  // Après envoi : message de confirmation
  if (envoye) {
    return (
      <div className="conteneur section">
        <h1>Événement envoyé</h1>
        {/* Explique la suite du processus */}
        <p>Votre événement est en attente de validation. Il sera publié dès qu'un administrateur l'aura approuvé.</p>
        {/* Actions suivantes */}
        <p>
          <Link to="/mes-soumissions">Suivre mes soumissions</Link>
        </p>
        <button type="button" className="bouton bouton--simple" onClick={() => { setValeurs(VIDE); setEnvoye(false); }}>
          Proposer un autre événement
        </button>
      </div>
    );
  }

  // Rend le formulaire
  return (
    <div className="conteneur section">
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <h1>Proposer un événement</h1>
        {/* Explication */}
        <p>Votre événement sera vérifié avant d'apparaître sur le site.</p>
        {/* Titre */}
        <Champ id="titre" label="Titre" valeur={valeurs.titre} onChange={modifier} erreur={erreurs.titre} />
        {/* Description */}
        <Champ id="description" label="Description" as="textarea" rows={4} valeur={valeurs.description} onChange={modifier} erreur={erreurs.description} />
        {/* Date de début */}
        <Champ id="dateDebut" label="Début" type="datetime-local" valeur={valeurs.dateDebut} onChange={modifier} erreur={erreurs.dateDebut} />
        {/* Date de fin */}
        <Champ id="dateFin" label="Fin (facultatif)" type="datetime-local" valeur={valeurs.dateFin} onChange={modifier} erreur={erreurs.dateFin} />
        {/* Nom du lieu */}
        <Champ id="lieuNom" label="Nom du lieu (facultatif)" valeur={valeurs.lieuNom} onChange={modifier} />
        {/* Adresse */}
        <Champ id="adresse" label="Adresse (facultatif)" valeur={valeurs.adresse} onChange={modifier} />
        {/* Quartier */}
        <Champ id="quartier" label="Quartier (facultatif)" valeur={valeurs.quartier} onChange={modifier} />
        {/* Prix */}
        <Champ id="prix" label="Prix (ex : Gratuit, 2000 FCFA)" valeur={valeurs.prix} onChange={modifier} />
        {/* Affiche ou photo : choisie sur l'appareil puis envoyée à Cloudinary */}
        <ChampImage id="photo" label="Affiche ou photo (facultatif)" valeur={valeurs.photo} onChange={(adresse) => setValeurs((v) => ({ ...v, photo: adresse }))} erreur={erreurs.photo} />
        {/* Photos supplémentaires : elles s'affichent dans la galerie de la page de détail */}
        <ChampImages id="photos" label="Photos supplémentaires (facultatif)" valeurs={valeurs.photos} onChange={(adresses) => setValeurs((v) => ({ ...v, photos: adresses }))} />
        {/* Billetterie */}
        <Champ id="lienBilletterie" label="Lien de billetterie (facultatif)" type="url" valeur={valeurs.lienBilletterie} onChange={modifier} erreur={erreurs.lienBilletterie} />
        {/* Erreur du serveur */}
        <MessageErreur message={erreurServeur} />
        {/* Bouton d'envoi */}
        <button type="submit" className="bouton" disabled={envoi}>
          {envoi ? 'Envoi…' : 'Envoyer pour validation'}
        </button>
      </form>
    </div>
  );
}
