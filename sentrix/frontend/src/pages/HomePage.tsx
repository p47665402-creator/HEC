import { useQuery } from '@tanstack/react-query'

import { getHealth } from '../services/api'

export default function HomePage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  })

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-sentrix-accent">SENTRIX</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-sentrix-foreground sm:text-5xl">
        Comprenez votre sécurité.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-sentrix-muted">
        Surveillance défensive de la sécurité de vos infrastructures web.
      </p>
      <section className="mt-10 rounded-xl border border-sentrix-card bg-sentrix-card p-6" aria-labelledby="api-status-title">
        <h2 id="api-status-title" className="text-lg font-semibold text-sentrix-foreground">
          Connexion à l’API
        </h2>
        {isLoading && <p role="status" className="mt-3 text-sentrix-muted">Connexion en cours…</p>}
        {isError && (
          <p role="alert" className="mt-3 text-red-400">
            API indisponible : {error instanceof Error ? error.message : 'erreur inconnue'}
          </p>
        )}
        {data && (
          <p role="status" className="mt-3 text-sentrix-accent">
            API {data.status} — environnement {data.environment}
          </p>
        )}
      </section>
    </main>
  )
}
