export type HealthResponse = {
  status: string
  environment: string
}

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(`${apiUrl}/api/health`)

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json() as Promise<HealthResponse>
}
