import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'

export default function PortailEtudiant() {
  const [connecte, setConnecte] = useState(false)
  const [erreur, setErreur] = useState(false)

  function connexion(e) {
    e.preventDefault()
    const donnees = new FormData(e.target)
    const identifiant = donnees.get('identifiant')
    const motDePasse = donnees.get('motdepasse')
    if (identifiant && motDePasse) {
      setErreur(false)
      setConnecte(true)
    } else {
      setErreur(true)
    }
  }

  if (connecte) {
    return (
      <>
        <PageHeader titre="Tableau de bord" sousTitre="Bienvenue sur votre espace personnel." />
        <section className="section">
          <div className="container">
            <div className="cartes-grid">
              <article className="carte">
                <h3>Mes cours</h3>
                <p>Comptabilité analytique, Macroéconomie, Droit des sociétés, Marketing stratégique.</p>
                <div className="carte-meta"><span>Semestre 1 — 4 matières</span></div>
              </article>
              <article className="carte">
                <h3>Mes notes</h3>
                <p>Aucune nouvelle note publiée cette semaine. Les partiels du semestre 1 seront publiés en janvier.</p>
              </article>
              <article className="carte">
                <h3>Mes documents</h3>
                <p>Certificat de scolarité, attestation d'assurance, convention de stage : téléchargez vos documents administratifs.</p>
              </article>
              <article className="carte">
                <h3>Messagerie</h3>
                <p>2 messages non lus de la scolarité concernant votre emploi du temps du mois de janvier.</p>
              </article>
            </div>
            <div className="centre">
              <button className="btn btn-contour" onClick={() => setConnecte(false)}>Se déconnecter</button>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader titre="Portail étudiant" sousTitre="Connectez-vous pour accéder à votre espace personnel." />
      <section className="section">
        <div className="container container-etroit">
          <form className="formulaire carte carte-portail" onSubmit={connexion}>
            <label>Identifiant<input name="identifiant" type="text" required placeholder="prenom.nom@etu.hec-universite.fr" /></label>
            <label>Mot de passe<input name="motdepasse" type="password" required placeholder="••••••••" /></label>
            {erreur && <p className="alerte-erreur">Veuillez renseigner tous les champs.</p>}
            <button type="submit" className="btn btn-primaire">Se connecter</button>
            <p className="portail-note">
              Démonstration : saisissez n'importe quel identifiant et mot de passe pour explorer le tableau de bord.
            </p>
          </form>
        </div>
      </section>
    </>
  )
}
