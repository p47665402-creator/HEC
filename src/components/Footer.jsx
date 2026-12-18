import { Link } from 'react-router-dom'
import { universite } from '../data/site.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand">
            <span className="brand-mark">{universite.nom}</span>
            <span className="brand-sub">{universite.nomComplet}</span>
          </div>
          <p className="footer-slogan">{universite.slogan}</p>
        </div>
        <div>
          <h4>Navigation</h4>
          <ul>
            <li><Link to="/formations">Formations</Link></li>
            <li><Link to="/admission">Admission</Link></li>
            <li><Link to="/recherche">Recherche</Link></li>
            <li><Link to="/portail">Portail étudiant</Link></li>
          </ul>
        </div>
        <div>
          <h4>Campus</h4>
          <ul>
            <li><Link to="/vie-etudiante">Vie étudiante</Link></li>
            <li><Link to="/galerie">Galerie</Link></li>
            <li><Link to="/actualites">Actualités</Link></li>
            <li><Link to="/partenariats">Partenariats</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li>{universite.adresse}</li>
            <li>{universite.telephone}</li>
            <li>{universite.email}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} {universite.nomComplet}. Tous droits réservés.</span>
        <span>Accréditée par le Ministère de l'Enseignement Supérieur du Tchad</span>
      </div>
    </footer>
  )
}
