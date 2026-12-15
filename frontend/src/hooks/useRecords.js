import { useCallback, useEffect, useState } from 'react'
import { API_URL, getList } from '../services/api'

export function useRecords(token, activeSection, searchTerm = '', ordering = '') {
  const [records, setRecords] = useState([])
  const [allWeightRecords, setAllWeightRecords] = useState([])
  const [animals, setAnimals] = useState([])
  const [feeds, setFeeds] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadRecords = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()

      if (searchTerm.trim()) {
        params.set('search', searchTerm.trim())
      }

      if (ordering) {
        params.set('ordering', ordering)
      }

      const query = params.toString()
      const url = `${API_URL}${activeSection}/${query ? `?${query}` : ''}`

      const response = await fetch(url, {
        headers: { Authorization: `Token ${token}` },
      })

      if (!response.ok) {
        throw new Error(`Ошибка загрузки данных: ${response.status}`)
      }

      const data = await response.json()
      setRecords(getList(data))
    } catch (err) {
      setError(err.message)
      setRecords([])
    } finally {
      setLoading(false)
    }
  }, [token, activeSection, searchTerm, ordering])

  // Загрузка полного списка взвешиваний без поиска и сортировки.
  const loadAllWeightRecords = useCallback(async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_URL}weight-records/`, {
        headers: { Authorization: `Token ${token}` },
      })

      if (!response.ok) {
        throw new Error('Не удалось загрузить полную историю взвешиваний.')
      }

      const data = await response.json()
      setAllWeightRecords(getList(data))
    } catch (err) {
      setAllWeightRecords([])
      setError(err.message)
    }
  }, [token])

  const loadFeedingOptions = useCallback(async () => {
    try {
      const headers = { Authorization: `Token ${token}` }

      const [animalsResponse, feedsResponse] = await Promise.all([
        fetch(`${API_URL}animals/`, { headers }),
        fetch(`${API_URL}feeds/`, { headers }),
      ])

      if (!animalsResponse.ok || !feedsResponse.ok) {
        throw new Error('Не удалось загрузить список животных и кормов.')
      }

      const [animalsData, feedsData] = await Promise.all([
        animalsResponse.json(),
        feedsResponse.json(),
      ])

      setAnimals(getList(animalsData))
      setFeeds(getList(feedsData))
    } catch (err) {
      setAnimals([])
      setFeeds([])
      setError(err.message)
    }
  }, [token])

  const loadAnimalOptions = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}animals/`, {
        headers: { Authorization: `Token ${token}` },
      })

      if (!response.ok) {
        throw new Error('Не удалось загрузить список животных.')
      }

      const data = await response.json()
      setAnimals(getList(data))
    } catch (err) {
      setAnimals([])
      setError(err.message)
    }
  }, [token])

  const loadRationOptions = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}feeds/`, {
        headers: { Authorization: `Token ${token}` },
      })

      if (!response.ok) {
        throw new Error('Не удалось загрузить список кормов.')
      }

      const data = await response.json()
      setFeeds(getList(data))
    } catch (err) {
      setFeeds([])
      setError(err.message)
    }
  }, [token])

  useEffect(() => {
    if (!token) return

    let cancelled = false

    const timer = setTimeout(() => {
      if (cancelled) return

      loadRecords()

      if (activeSection === 'weight-records') {
        loadAllWeightRecords()
      }

      if (activeSection === 'feedings') {
        loadFeedingOptions()
      }

      if (
        activeSection === 'milk-records' ||
        activeSection === 'reproduction' ||
        activeSection === 'weight-records'
      ) {
        loadAnimalOptions()
      }

      if (activeSection === 'rations') {
        loadRationOptions()
      }
    }, 0)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [
    token,
    activeSection,
    loadRecords,
    loadAllWeightRecords,
    loadFeedingOptions,
    loadAnimalOptions,
    loadRationOptions,
  ])

  return {
    records,
    setRecords,
    allWeightRecords,
    animals,
    setAnimals,
    feeds,
    setFeeds,
    loading,
    error,
    setError,
    loadRecords,
  }
}
