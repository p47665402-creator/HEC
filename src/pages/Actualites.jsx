import PageHeader from '../components/PageHeader.jsx'
import { actualites, evenements } from '../data/site.js'

export default function Actualites() {
  return (
    <>
      <PageHeader
        titre="Actualités & Événements"
        sousTitre="Toute l'actualité de l'université et les temps forts à venir."
      />
      <section className="section">
        <div className="container">
          <h2 className="section-titre">Événements à venir</h2>
          <div className="evenements-grid">
            {evenements.map((e) => (
              <article key={e.id} className="evenement">
                <div className="evenement-date">
                  <span>{e.date}</span>
                  <small>{e.heure}</small>
                </div>
                <div>
                  <h3>{e.titre}</h3>
                  <p className="evenement-lieu">{e.lieu}</p>
                  <p>{e.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-foncee">
        <div className="container">
          <h2 className="section-titre">Actualités</h2>
          <div className="cartes-grid">
            {actualites.map((a) => (
              <article key={a.id} className="carte carte-actu">
                <div className="actu-meta">
                  <span className="badge">{a.categorie}</span>
                  <span className="actu-date">{a.date}</span>
                </div>
                <h3>{a.titre}</h3>
                <p>{a.resume}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
