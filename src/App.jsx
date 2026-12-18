import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import Accueil from './pages/Accueil.jsx'
import Formations from './pages/Formations.jsx'
import VieEtudiante from './pages/VieEtudiante.jsx'
import Recherche from './pages/Recherche.jsx'
import Admission from './pages/Admission.jsx'
import Actualites from './pages/Actualites.jsx'
import Galerie from './pages/Galerie.jsx'
import Partenariats from './pages/Partenariats.jsx'
import PortailEtudiant from './pages/PortailEtudiant.jsx'
import Contact from './pages/Contact.jsx'

export default function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/formations" element={<Formations />} />
          <Route path="/vie-etudiante" element={<VieEtudiante />} />
          <Route path="/recherche" element={<Recherche />} />
          <Route path="/admission" element={<Admission />} />
          <Route path="/actualites" element={<Actualites />} />
          <Route path="/galerie" element={<Galerie />} />
          <Route path="/partenariats" element={<Partenariats />} />
          <Route path="/portail" element={<PortailEtudiant />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Accueil />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
