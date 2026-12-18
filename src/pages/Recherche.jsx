import PageHeader from '../components/PageHeader.jsx'
import { laboratoires, chiffres } from '../data/site.js'

export default function Recherche() {
  return (
    <>
      <PageHeader
        titre="Recherche"
        sousTitre="Trois laboratoires, une ambition : produire une connaissance utile au monde."
      />
      <section className="section">
        <div className="container">
          <div className="stats-grid stats-embra">
            {chiffres.map((c) => (
              <div key={c.label} className="stat">
                <span className="stat-valeur">{c.valeur}</span>
                <span className="stat-label">{c.label}</span>
              </div>
            ))}
          </div>
          <h2 className="section-titre">Nos laboratoires</h2>
          <div className="cartes-grid">
            {laboratoires.map((labo) => (
              <article key={labo.id} className="carte">
                <h3>{labo.nom}</h3>
                <p>{labo.resultats}</p>
                <div className="debouchees">
                  {labo.thematiques.map((t) => (
                    <span key={t} className="etiquette">{t}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-foncee">
        <div className="container">
          <h2 className="section-titre">Chaires & publications</h2>
          <div className="deux-colonnes">
            <div>
              <h3>Chaires industrielles</h3>
              <p>
                Six chaires co-financées par des partenaires privés animent la recherche appliquée :
                finance durable, intelligence artificielle, entrepreneuriat social, supply chain,
                cybersécurité et management interculturel.
              </p>
            </div>
            <div>
              <h3>Publications</h3>
              <p>
                Nos équipes publient chaque année plus de 120 articles dans des revues à comité de
                lecture, parmi lesquelles 40% sont classées catégorie 1 ou 2 par le CNRS.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
