import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { universite } from '../data/site.js'

const liens = [
  { to: "/", label: "Accueil" },
  { to: "/formations", label: "Formations" },
  { to: "/vie-etudiante", label: "Vie étudiante" },
  { to: "/recherche", label: "Recherche" },
  { to: "/admission", label: "Admission" },
  { to: "/actualites", label: "Actualités" },
  { to: "/galerie", label: "Galerie" },
  { to: "/partenariats", label: "Partenariats" },
  { to: "/contact", label: "Contact" },
]

export default function Navbar() {
  const [ouvert, setOuvert] = useState(false)

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand" onClick={() => setOuvert(false)}>
          <span className="brand-mark">{universite.nom}</span>
          <span className="brand-sub">{universite.nomComplet}</span>
        </Link>
        <nav className={`nav-links ${ouvert ? "ouvert" : ""}`}>
          {liens.map((lien) => (
            <NavLink
              key={lien.to}
              to={lien.to}
              className={({ isActive }) => `nav-link ${isActive ? "actif" : ""}`}
              onClick={() => setOuvert(false)}
            >
              {lien.label}
            </NavLink>
          ))}
          <NavLink to="/portail" className="btn btn-or nav-cta" onClick={() => setOuvert(false)}>
            Portail étudiant
          </NavLink>
        </nav>
        <button
          className="burger"
          aria-label="Ouvrir le menu"
          aria-expanded={ouvert}
          onClick={() => setOuvert(!ouvert)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
