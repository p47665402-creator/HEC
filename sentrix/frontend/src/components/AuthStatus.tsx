import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

import { getMe, logout } from '../services/auth'

export default function AuthStatus() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
  })
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(['me'], null)
      queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  if (isLoading) {
    return null
  }

  return (
    <nav className="border-b border-sentrix-card bg-sentrix-surface px-6 py-3" aria-label="Compte">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Link to="/" className="font-semibold text-sentrix-foreground">SENTRIX</Link>
        {data ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-sentrix-muted">{data.email}</span>
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="rounded-md border border-sentrix-muted px-3 py-1 text-sm text-sentrix-foreground disabled:opacity-50"
            >
              Déconnexion
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm text-sentrix-muted">Connexion</Link>
            <Link to="/register" className="text-sm text-sentrix-accent">Créer un compte</Link>
          </div>
        )}
      </div>
      {logoutMutation.isError && <p role="alert" className="mt-2 text-sm text-red-400">Déconnexion impossible</p>}
    </nav>
  )
}
