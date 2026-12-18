import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { formations, formationsFiltres } from '../data/site.js'

export default function Formations() {
  const [filtre, setFiltre] = useState('Tous')
  const liste = filtre === 'Tous' ? formations : formations.filter((f) => f.cycle === filtre)

  return (
    <>
      <PageHeader
        titre="Formations"
        sousTitre="Six programmes d'excellence, de la licence au MBA Executive."
      />
      <section className="section">
        <div className="container">
          <div className="filtres">
            {formationsFiltres.map((f) => (
              <button
                key={f}
                className={`filtre-btn ${filtre === f ? 'actif' : ''}`}
                onClick={() => setFiltre(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="cartes-grid">
            {liste.map((f) => (
              <article key={f.id} className="carte">
                <span className="badge">{f.cycle}</span>
                <h3>{f.titre}</h3>
                <p>{f.description}</p>
                <div className="carte-meta">
                  <span>{f.duree}</span>
                  <span>{f.capacite}</span>
                </div>
                <div className="debouchees">
                  {f.debouchees.map((d) => (
                    <span key={d} className="etiquette">{d}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          {liste.length === 0 && <p className="centre">Aucune formation dans cette catégorie.</p>}
        </div>
      </section>
    </>
  )
}
