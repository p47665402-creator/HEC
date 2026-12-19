import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'

import { login, register } from '../services/auth'

const schema = z.object({
  email: z.string().email('E-mail invalide'),
  password: z.string().min(12, 'Le mot de passe doit contenir au moins 12 caractères'),
})

type FormValues = z.infer<typeof schema>

type AuthFormProps = {
  mode: 'login' | 'register'
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === 'register'
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      isRegister ? register(values.email, values.password) : login(values.email, values.password),
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user)
      navigate('/')
    },
  })

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-16">
      <section className="rounded-xl border border-sentrix-card bg-sentrix-card p-6">
        <h1 className="text-2xl font-bold text-sentrix-foreground">
          {isRegister ? 'Créer un compte' : 'Connexion'}
        </h1>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-sentrix-foreground">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="mt-1 w-full rounded-md border border-sentrix-muted bg-sentrix-background px-3 py-2 text-sentrix-foreground"
              {...registerField('email')}
            />
            {errors.email && <p role="alert" className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-sentrix-foreground">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className="mt-1 w-full rounded-md border border-sentrix-muted bg-sentrix-background px-3 py-2 text-sentrix-foreground"
              {...registerField('password')}
            />
            {errors.password && <p role="alert" className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
          </div>
          {mutation.isError && (
            <p role="alert" className="text-sm text-red-400">
              {mutation.error instanceof Error ? mutation.error.message : 'Erreur inattendue'}
            </p>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full rounded-md bg-sentrix-primary px-4 py-2 font-semibold text-sentrix-foreground disabled:opacity-50"
          >
            {mutation.isPending ? 'Patientez…' : isRegister ? 'Créer un compte' : 'Connexion'}
          </button>
        </form>
        <p className="mt-4 text-sm text-sentrix-muted">
          {isRegister ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <Link to={isRegister ? '/login' : '/register'} className="text-sentrix-accent">
            {isRegister ? 'Connexion' : 'Créer un compte'}
          </Link>
        </p>
      </section>
    </main>
  )
}
