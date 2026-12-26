// Importe les fonctions de test de Vitest
import { describe, expect, test } from 'vitest';
// Importe les fonctions à tester
import { etiquetteDate, jourMois, lienItineraire, optimiserImage } from '../src/utils/format.js';

// Date de référence : 10 janvier 2027 à 12h00 (heure locale)
const MAINTENANT = new Date(2027, 0, 10, 12, 0);

// Groupe de tests des fonctions de date
describe('etiquetteDate', () => {
  // Un événement le jour même
  test("renvoie Aujourd'hui", () => {
    expect(etiquetteDate(new Date(2027, 0, 10, 20, 0), null, MAINTENANT)).toBe("Aujourd'hui");
  });

  // Un événement le lendemain
  test('renvoie Demain', () => {
    expect(etiquetteDate(new Date(2027, 0, 11, 9, 0), null, MAINTENANT)).toBe('Demain');
  });

  // Un événement dans deux jours
  test('renvoie J-2', () => {
    expect(etiquetteDate(new Date(2027, 0, 12, 9, 0), null, MAINTENANT)).toBe('J-2');
  });

  // Un événement commencé et pas fini
  test('renvoie En cours', () => {
    expect(etiquetteDate(new Date(2027, 0, 9, 9, 0), new Date(2027, 0, 11, 9, 0), MAINTENANT)).toBe('En cours');
  });

  // Un événement passé
  test('renvoie un texte vide pour le passé', () => {
    expect(etiquetteDate(new Date(2027, 0, 1, 9, 0), new Date(2027, 0, 2, 9, 0), MAINTENANT)).toBe('');
  });
});

// Tests des utilitaires d'affichage
describe('utilitaires', () => {
  // Le badge de date
  test('jourMois renvoie le jour et le mois abrégé', () => {
    expect(jourMois(new Date(2027, 11, 25, 12, 0))).toEqual({ jour: 25, mois: 'DÉC' });
  });

  // Le lien d'itinéraire ignore les morceaux vides et encode le texte
  test('lienItineraire encode la recherche', () => {
    const lien = lienItineraire(['Bar du Port', '', "N'Djamena"]);
    expect(lien).toContain('query=');
    expect(lien).toContain(encodeURIComponent("Bar du Port, N'Djamena"));
  });
});

// Tests de l'allègement des images
describe('optimiserImage', () => {
  // Une image Cloudinary reçoit des réglages automatiques
  test('ajoute les réglages à une image Cloudinary', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v123/go-finder/flyer.jpg';
    expect(optimiserImage(url, 700)).toBe('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_700/v123/go-finder/flyer.jpg');
  });

  // Une autre adresse n'est pas modifiée
  test('ne modifie pas une image d\'un autre site', () => {
    expect(optimiserImage('https://exemple.com/a.jpg', 700)).toBe('https://exemple.com/a.jpg');
  });

  // Une valeur vide reste vide
  test('gère une valeur vide', () => {
    expect(optimiserImage('', 700)).toBe('');
  });
});
