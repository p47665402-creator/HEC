import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { register as registerUser } from '../services/auth'
import AuthForm from './AuthForm'

vi.mock('../services/auth', () => ({
  login: vi.fn(),
  register: vi.fn(),
}))

const mockedRegister = vi.mocked(registerUser)

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AuthForm mode="register" />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AuthForm', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('valide l’e-mail et la longueur du mot de passe', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.type(screen.getByLabelText('E-mail'), 'invalide')
    await user.type(screen.getByLabelText('Mot de passe'), 'court')
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }))

    expect(await screen.findByText('E-mail invalide')).toBeInTheDocument()
    expect(screen.getByText('Le mot de passe doit contenir au moins 12 caractères')).toBeInTheDocument()
    expect(mockedRegister).not.toHaveBeenCalled()
  })

  it('envoie les identifiants à l’API', async () => {
    const user = userEvent.setup()
    mockedRegister.mockResolvedValue({
      id: '8f14e45f-0b3f-4b1f-9f3f-2f6f0f0f0f0f',
      email: 'user@example.com',
      is_active: true,
    })
    renderForm()

    await user.type(screen.getByLabelText('E-mail'), 'user@example.com')
    await user.type(screen.getByLabelText('Mot de passe'), 'motdepasse-securise')
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }))

    await waitFor(() => {
      expect(mockedRegister).toHaveBeenCalledWith('user@example.com', 'motdepasse-securise')
    })
  })
})
