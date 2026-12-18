import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'

const etapes = [
  { num: "1", titre: "Dossier en ligne", texte: "Créez votre compte candidat et déposez vos pièces : relevés de notes, CV et lettre de motivation." },
  { num: "2", titre: "Étude du dossier", texte: "Une commission pédagogique examine chaque dossier sous 4 semaines." },
  { num: "3", titre: "Entretien", texte: "Les candidats pré-sélectionnés sont convoqués à un entretien de motivation, en présentiel ou en visio." },
  { num: "4", titre: "Réponse finale", texte: "Les admissions sont publiées par email, avec un délai de 15 jours pour confirmer votre place." },
]

const calendrier = [
  { periode: "1er décembre – 15 mars", evenement: "Ouverture des candidatures en ligne" },
  { periode: "Avril", evenement: "Entretiens de sélection" },
  { periode: "15 mai", evenement: "Publication des admissions principales" },
  { periode: "Juin – Juillet", evenement: "Admissions complémentaires (selon places disponibles)" },
  { periode: "1er septembre", evenement: "Rentrée académique" },
]

export default function Admission() {
  const [envoye, setEnvoye] = useState(false)

  function soumettre(e) {
    e.preventDefault()
    setEnvoye(true)
  }

  return (
    <>
      <PageHeader
        titre="Admission"
        sousTitre="Rejoignez une université sélective et engagée pour la réussite de ses étudiants."
      />
      <section className="section">
        <div className="container">
          <h2 className="section-titre">Les étapes de candidature</h2>
          <div className="etapes-grid">
            {etapes.map((e) => (
              <div key={e.num} className="etape">
                <span className="etape-num">{e.num}</span>
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-foncee">
        <div className="container">
          <h2 className="section-titre">Calendrier 2026</h2>
          <ul className="calendrier">
            {calendrier.map((c) => (
              <li key={c.periode}>
                <span className="periode">{c.periode}</span>
                <span>{c.evenement}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="container container-etroit">
          <h2 className="section-titre">Demander des informations</h2>
          {envoye ? (
            <div className="alerte-succes">
              <strong>Merci !</strong> Votre demande a bien été enregistrée. Notre équipe
              admissions vous répondra sous 48 heures ouvrées.
            </div>
          ) : (
            <form className="formulaire" onSubmit={soumettre}>
              <div className="champ-double">
                <label>Nom complet<input type="text" required placeholder="Jean Dupont" /></label>
                <label>Email<input type="email" required placeholder="jean.dupont@email.fr" /></label>
              </div>
              <label>Programme souhaité
                <select required defaultValue="">
                  <option value="" disabled>Choisir un programme</option>
                  <option>Licence en Sciences de Gestion</option>
                  <option>Licence en Économie Appliquée</option>
                  <option>Master Finance d'Entreprise</option>
                  <option>Master Marketing Digital & Data</option>
                  <option>MBA Executive</option>
                  <option>Doctorat</option>
                </select>
              </label>
              <label>Message<textarea rows="4" placeholder="Votre question ou votre projet..." /></label>
              <button type="submit" className="btn btn-primaire">Envoyer ma demande</button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
