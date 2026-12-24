// Importe useContext, qui lit la valeur d'un contexte
import { useContext } from 'react';
// Importe le contexte d'authentification
import { AuthContext } from '../context/AuthContext';

// Raccourci : permet d'écrire useAuth() dans n'importe quel composant
export default function useAuth() {
  // Renvoie { user, chargement, login, register, logout }
  return useContext(AuthContext);
}
