import PageHeader from '../components/PageHeader.jsx'
import { partenaires } from '../data/site.js'

export default function Partenariats() {
  return (
    <>
      <PageHeader
        titre="Partenariats"
        sousTitre="Entreprises, universités et fondations : ensemble, nous allons plus loin."
      />
      <section className="section">
        <div className="container">
          <div className="cartes-grid">
            {partenaires.map((p) => (
              <article key={p.id} className="carte">
                <span className="badge">{p.type}</span>
                <h3>{p.nom}</h3>
                <p>{p.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="cta-bande">
        <div className="container cta-bande-inner">
          <div>
            <h2>Devenir partenaire</h2>
            <p>Chaires, recrutement, projets étudiants : construisons ensemble un partenariat sur mesure.</p>
          </div>
          <a href="mailto:partenariats@hec-universite.fr" className="btn btn-or btn-lg">Contacter le service partenariats</a>
        </div>
      </section>
    </>
  )
}
