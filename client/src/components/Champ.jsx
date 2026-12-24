// Champ de formulaire réutilisable : étiquette + saisie + message d'erreur
export default function Champ({ id, label, as = 'input', type = 'text', valeur, onChange, erreur, children, ...reste }) {
  // Balise utilisée : input, textarea ou select
  const Balise = as;
  // Rend le champ
  return (
    <div className="champ">
      {/* L'étiquette est reliée à la saisie par id : cliquer dessus active le champ */}
      <label htmlFor={id}>{label}</label>
      {/* La saisie : name = id pour que onChange sache quel champ modifier ; aria-invalid signale l'erreur aux lecteurs d'écran */}
      <Balise
        id={id}
        name={id}
        type={as === 'input' ? type : undefined}
        value={valeur}
        onChange={onChange}
        aria-invalid={Boolean(erreur)}
        aria-describedby={erreur ? id + '-erreur' : undefined}
        {...reste}
      >
        {/* Les options d'un select passent ici */}
        {children}
      </Balise>
      {/* Message d'erreur affiché sous le champ concerné */}
      {erreur && (
        <p id={id + '-erreur'} className="champ__erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}
