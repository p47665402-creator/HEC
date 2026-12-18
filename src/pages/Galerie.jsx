import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { galerie } from '../data/site.js'

export default function Galerie() {
  const [agrandi, setAgrandi] = useState(null)

  return (
    <>
      <PageHeader
        titre="Galerie"
        sousTitre="Découvrez le campus en images : lieux de vie, d'études et de rencontres."
      />
      <section className="section">
        <div className="container">
          <div className="galerie-grid">
            {galerie.map((g) => (
              <figure
                key={g.id}
                className={`galerie-item teinte-${g.teinte}`}
                onClick={() => setAgrandi(g)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setAgrandi(g)}
              >
                <figcaption>{g.legende}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      {agrandi && (
        <div className="lightbox" onClick={() => setAgrandi(null)}>
          <div className="lightbox-contenu" onClick={(e) => e.stopPropagation()}>
            <div className={`galerie-item grand teinte-${agrandi.teinte}`} />
            <p>{agrandi.legende}</p>
            <button className="btn btn-contour-clair" onClick={() => setAgrandi(null)}>Fermer</button>
          </div>
        </div>
      )}
    </>
  )
}
