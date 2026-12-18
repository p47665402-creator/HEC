import PageHeader from '../components/PageHeader.jsx'
import { clubsEtudiants } from '../data/site.js'

const services = [
  { titre: "Hébergement", texte: "Trois résidences universitaires sur le campus, 1 200 logements meublés à tarif préférentiel." },
  { titre: "Bibliothèque", texte: "Ouverte 24h/24 en période d'examens : 180 000 ouvrages, bases de données et espaces collaboratifs." },
  { titre: "Sport & bien-être", texte: "Halle des sports, salle de musculation, piscine olympique et plus de 20 sections sportives." },
  { titre: "Santé", texte: "Infirmerie, psychologue et service de médecine préventive gratuits pour tous les étudiants." },
  { titre: "Restauration", texte: "Restaurant universitaire, cafétéria bio et food-trucks variés ouverts du matin au soir." },
  { titre: "International", texte: "Bureau des relations internationales : 85 universités partenaires et bourses de mobilité." },
]

export default function VieEtudiante() {
  return (
    <>
      <PageHeader
        titre="Vie étudiante"
        sousTitre="Un campus vivant où les études riment avec épanouissement."
      />
      <section className="section">
        <div className="container">
          <h2 className="section-titre">Services du campus</h2>
          <div className="cartes-grid">
            {services.map((s) => (
              <article key={s.titre} className="carte">
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-foncee">
        <div className="container">
          <h2 className="section-titre">Clubs & associations</h2>
          <p className="section-sous-titre">Plus de 40 associations animent le campus au quotidien.</p>
          <div className="cartes-grid">
            {clubsEtudiants.map((c) => (
              <article key={c.id} className="carte">
                <h3>{c.nom}</h3>
                <p>{c.description}</p>
                <div className="carte-meta">
                  <span>{c.membres} membres</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
