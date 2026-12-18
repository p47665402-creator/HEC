export default function PageHeader({ titre, sousTitre }) {
  return (
    <section className="page-header">
      <div className="container">
        <h1>{titre}</h1>
        {sousTitre && <p>{sousTitre}</p>}
      </div>
    </section>
  )
}
