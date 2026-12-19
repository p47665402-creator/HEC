import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getHealth } from '../services/api'
import HomePage from './HomePage'

vi.mock('../services/api', () => ({
  getHealth: vi.fn(),
}))

const mockedGetHealth = vi.mocked(getHealth)

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <HomePage />
    </QueryClientProvider>,
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('affiche le statut de l’API', async () => {
    mockedGetHealth.mockResolvedValue({ status: 'ok', environment: 'test' })
    renderPage()

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('API ok — environnement test')
    })
  })

  it('affiche une erreur lorsque l’API est indisponible', async () => {
    mockedGetHealth.mockRejectedValue(new Error('service injoignable'))
    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('service injoignable')
  })
})
