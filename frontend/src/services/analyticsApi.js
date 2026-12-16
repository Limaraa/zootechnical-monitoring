import { API_URL, getList } from './api'

const endpoints = [
  'animals',
  'feeds',
  'rations',
  'feedings',
  'milk-records',
  'reproduction',
  'weight-records',
]

export async function loadAnalyticsData(token) {
  const headers = {
    Authorization: `Token ${token}`,
  }

  const responses = await Promise.all(
    endpoints.map(async (endpoint) => {
      const response = await fetch(`${API_URL}${endpoint}/`, {
        headers,
      })

      if (!response.ok) {
        throw new Error(
          `Не удалось загрузить раздел ${endpoint}: ${response.status}`
        )
      }

      return getList(await response.json())
    })
  )

  return {
    animals: responses[0],
    feeds: responses[1],
    rations: responses[2],
    feedings: responses[3],
    milkRecords: responses[4],
    reproduction: responses[5],
    weightRecords: responses[6],
  }
}

// Загрузка месячной молочной продуктивности отдельного животного
export async function loadMilkAnalytics(token, animalId, year) {
  const params = new URLSearchParams({
    animal: String(animalId),
    year: String(year),
  })

  const response = await fetch(
    `${API_URL}analytics/milk/?${params.toString()}`,
    {
      headers: {
        Authorization: `Token ${token}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error(
      `Не удалось загрузить молочную аналитику: ${response.status}`
    )
  }

  return response.json()
}
