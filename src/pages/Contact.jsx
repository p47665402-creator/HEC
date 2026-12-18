import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { universite } from '../data/site.js'

export default function Contact() {
  const [envoye, setEnvoye] = useState(false)

  function soumettre(e) {
    e.preventDefault()
    setEnvoye(true)
  }

  return (
    <>
      <PageHeader titre="Contact" sousTitre="Notre équipe vous répond du lundi au vendredi, de 9h à 18h." />
      <section className="section">
        <div className="container contact-grid">
          <div className="contact-infos">
            <h2 className="section-titre">Nous trouver</h2>
            <ul>
              <li><strong>Adresse :</strong> {universite.adresse}</li>
              <li><strong>Téléphone :</strong> {universite.telephone}</li>
              <li><strong>Email :</strong> {universite.email}</li>
              <li><strong>Accès :</strong> en plein cœur de N'Djamena, à 10 minutes de l'aéroport international</li>
            </ul>
            <div className="carte-plan" aria-label="Carte du campus stylisée">
              <div className="plan-rue" />
              <div className="plan-bloc b1" />
              <div className="plan-bloc b2" />
              <div className="plan-bloc b3" />
              <div className="plan-jardin" />
              <span className="plan-marqueur">HEC</span>
            </div>
          </div>
          <div>
            <h2 className="section-titre">Écrivez-nous</h2>
            {envoye ? (
              <div className="alerte-succes">
                <strong>Message envoyé !</strong> Nous vous répondrons dans les plus brefs délais.
              </div>
            ) : (
              <form className="formulaire" onSubmit={soumettre}>
                <div className="champ-double">
                  <label>Nom<input type="text" required placeholder="Votre nom" /></label>
                  <label>Email<input type="email" required placeholder="vous@email.fr" /></label>
                </div>
                <label>Sujet
                  <select required defaultValue="">
                    <option value="" disabled>Choisir un sujet</option>
                    <option>Admission & candidatures</option>
                    <option>Programmes & pédagogie</option>
                    <option>Partenariats entreprises</option>
                    <option>Presse & médias</option>
                    <option>Autre</option>
                  </select>
                </label>
                <label>Message<textarea rows="5" required placeholder="Votre message..." /></label>
                <button type="submit" className="btn btn-primaire">Envoyer</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
