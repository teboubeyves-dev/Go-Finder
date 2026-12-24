// Importe l'état local
import { useState } from 'react';
// Importe les appels API et l'extraction d'erreur
import { abonner, envoyerMessage } from '../services/divers.service';
import { extraireErreur } from '../services/api';
// Importe la validation et les composants
import { emailValide, sansVides, validerContact } from '../utils/validators';
import Champ from '../components/Champ';
import { MessageErreur } from '../components/Etat';

// Page de contact : formulaire de message + inscription à la newsletter
export default function Contact() {
  // Valeurs du formulaire de contact
  const [contact, setContact] = useState({ nom: '', email: '', sujet: '', message: '' });
  // Erreurs de validation du contact
  const [erreursContact, setErreursContact] = useState({});
  // Erreur serveur et confirmation du contact
  const [erreurContact, setErreurContact] = useState('');
  const [confirmationContact, setConfirmationContact] = useState('');
  // Valeurs et états de la newsletter
  const [emailNews, setEmailNews] = useState('');
  const [erreurNews, setErreurNews] = useState('');
  const [confirmationNews, setConfirmationNews] = useState('');

  // Met à jour un champ du contact
  const modifierContact = (e) => setContact({ ...contact, [e.target.name]: e.target.value });

  // Envoie le message de contact
  async function envoyer(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface les messages précédents
    setErreurContact('');
    setConfirmationContact('');
    // Valide les champs
    const problemes = validerContact(contact);
    // Affiche les erreurs
    setErreursContact(problemes);
    // Stoppe s'il y a des erreurs
    if (Object.keys(problemes).length > 0) return;
    try {
      // Envoie les données sans champ vide
      await envoyerMessage(sansVides({ nom: contact.nom.trim(), email: contact.email.trim().toLowerCase(), sujet: contact.sujet.trim(), message: contact.message.trim() }));
      // Confirme l'envoi
      setConfirmationContact('Message envoyé. Nous vous répondrons par email.');
      // Vide le formulaire
      setContact({ nom: '', email: '', sujet: '', message: '' });
    } catch (erreur) {
      // Affiche l'erreur du serveur
      setErreurContact(extraireErreur(erreur));
    }
  }

  // Inscrit l'email à la newsletter
  async function sAbonner(e) {
    // Empêche le rechargement de la page
    e.preventDefault();
    // Efface les messages précédents
    setErreurNews('');
    setConfirmationNews('');
    // Contrôle l'email
    if (!emailValide(emailNews)) {
      setErreurNews('Saisissez une adresse email valide.');
      return;
    }
    try {
      // Inscrit l'email
      await abonner(emailNews.trim().toLowerCase());
      // Confirme l'inscription
      setConfirmationNews('Merci, vous êtes inscrit à la newsletter.');
      // Vide le champ
      setEmailNews('');
    } catch (erreur) {
      // Affiche l'erreur du serveur
      setErreurNews(extraireErreur(erreur));
    }
  }

  // Rend la page
  return (
    <div className="conteneur section">
      <h1>Contact</h1>
      {/* Formulaire de message */}
      <form className="formulaire" onSubmit={envoyer} noValidate>
        <h2>Nous écrire</h2>
        <Champ id="nom" label="Nom" valeur={contact.nom} onChange={modifierContact} erreur={erreursContact.nom} />
        <Champ id="email" label="Email" type="email" valeur={contact.email} onChange={modifierContact} erreur={erreursContact.email} />
        <Champ id="sujet" label="Sujet (facultatif)" valeur={contact.sujet} onChange={modifierContact} />
        <Champ id="message" label="Message" as="textarea" rows={5} valeur={contact.message} onChange={modifierContact} erreur={erreursContact.message} />
        {/* Erreur ou confirmation */}
        <MessageErreur message={erreurContact} />
        {confirmationContact && <p className="etat etat--succes" role="status">{confirmationContact}</p>}
        <button type="submit" className="bouton">
          Envoyer le message
        </button>
      </form>
      {/* Formulaire newsletter */}
      <form className="formulaire" onSubmit={sAbonner} noValidate>
        <h2>Recevoir les nouveautés</h2>
        <p>Une adresse email suffit, aucun compte n'est nécessaire.</p>
        <Champ id="emailNews" label="Email" type="email" valeur={emailNews} onChange={(e) => setEmailNews(e.target.value)} erreur={erreurNews} />
        {confirmationNews && <p className="etat etat--succes" role="status">{confirmationNews}</p>}
        <button type="submit" className="bouton">
          S'abonner
        </button>
      </form>
    </div>
  );
}
