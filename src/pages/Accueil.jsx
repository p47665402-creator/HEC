import { Link } from 'react-router-dom'
import { universite, chiffres, formations, actualites, evenements } from '../data/site.js'

export default function Accueil() {
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="hero-eyebrow">Bienvenue à {universite.nomComplet}</p>
          <h1>{universite.slogan}</h1>
          <p className="hero-texte">
            Depuis notre création, l'Université HEC-Tchad forme les dirigeants, chercheurs et entrepreneurs de demain.
            Rejoignez une communauté de 12 400 étudiants sur un campus d'exception à N'Djamena.
          </p>
          <div className="hero-actions">
            <Link to="/admission" className="btn btn-or">Candidater maintenant</Link>
            <Link to="/formations" className="btn btn-contour-clair">Découvrir nos formations</Link>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container stats-grid">
          {chiffres.map((c) => (
            <div key={c.label} className="stat">
              <span className="stat-valeur">{c.valeur}</span>
              <span className="stat-label">{c.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-titre">Programmes phares</h2>
          <p className="section-sous-titre">Des cursus d'excellence, du premier cycle au doctorat.</p>
          <div className="cartes-grid">
            {formations.slice(0, 3).map((f) => (
              <article key={f.id} className="carte">
                <span className="badge">{f.cycle}</span>
                <h3>{f.titre}</h3>
                <p>{f.description}</p>
                <div className="carte-meta">
                  <span>{f.duree}</span>
                  <span>{f.capacite}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="centre">
            <Link to="/formations" className="btn btn-contour">Toutes les formations</Link>
          </div>
        </div>
      </section>

      <section className="section section-foncee">
        <div className="container">
          <h2 className="section-titre">Prochains événements</h2>
          <p className="section-sous-titre">Rencontres, conférences et temps forts de la vie du campus.</p>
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

      <section className="section">
        <div className="container">
          <h2 className="section-titre">Dernières actualités</h2>
          <p className="section-sous-titre">Ce qui fait la vie de l'université, mois après mois.</p>
          <div className="cartes-grid">
            {actualites.slice(0, 3).map((a) => (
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
          <div className="centre">
            <Link to="/actualites" className="btn btn-contour">Toutes les actualités</Link>
          </div>
        </div>
      </section>

      <section className="cta-bande">
        <div className="container cta-bande-inner">
          <div>
            <h2>Prêt à rejoindre {universite.nom} ?</h2>
            <p>Les candidatures pour la rentrée 2026 sont ouvertes jusqu'au 15 mars.</p>
          </div>
          <Link to="/admission" className="btn btn-or btn-lg">Commencer ma candidature</Link>
        </div>
      </section>
    </>
  )
}
