import { useEffect, useState } from 'react'
import { API_URL } from '../services/api'

function calculateAge(birthDate) {
  if (!birthDate) return '-'

  const [year, month, day] = birthDate.split('-').map(Number)
  const today = new Date()

  let years = today.getFullYear() - year
  let months = today.getMonth() + 1 - month

  if (today.getDate() < day) {
    months -= 1
  }

  if (months < 0) {
    years -= 1
    months += 12
  }

  if (years < 0) return '-'

  if (years === 0 && months === 0) {
    return 'Менее месяца'
  }

  const yearWord = (value) => {
    const lastTwo = value % 100
    const last = value % 10

    if (lastTwo >= 11 && lastTwo <= 14) return 'лет'
    if (last === 1) return 'год'
    if (last >= 2 && last <= 4) return 'года'
    return 'лет'
  }

  const monthWord = (value) => {
    if (value === 1) return 'месяц'
    if (value >= 2 && value <= 4) return 'месяца'
    return 'месяцев'
  }

  if (years === 0) {
    return `${months} ${monthWord(months)}`
  }

  if (months === 0) {
    return `${years} ${yearWord(years)}`
  }

  return `${years} ${yearWord(years)} ${months} ${monthWord(months)}`
}

function getEventIcon(type) {
  const icons = {
    milk: '🥛',
    weight: '⚖️',
    feeding: '🌾',
    reproduction: '🐄',
  }

  return icons[type] || '📋'
}

function getStatusLabel(status) {
  const labels = {
    active: 'Активный',
    inactive: 'Неактивный',
  }

  return labels[status] || status
}

function getSexLabel(sex) {
  const labels = {
    female: 'Женский',
    male: 'Мужской',
  }

  return labels[sex] || sex || '-'
}

function getRecordWord(count) {
  const lastTwo = count % 100
  const last = count % 10

  if (lastTwo >= 11 && lastTwo <= 14) return 'записей'
  if (last === 1) return 'запись'
  if (last >= 2 && last <= 4) return 'записи'
  return 'записей'
}

export default function AnimalDetails({ animalId, token, onBack }) {
  const [animal, setAnimal] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadDetails() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${API_URL}animals/${animalId}/details/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error(
            `Не удалось загрузить карточку животного: ${response.status}`
          )
        }

        const data = await response.json()

        if (!cancelled) {
          setAnimal(data.animal)
          setHistory(data.history || [])
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadDetails()

    return () => {
      cancelled = true
    }
  }, [animalId, token])

  if (loading) {
    return <div className="empty-state">Загрузка карточки животного...</div>
  }

  if (error) {
    return (
      <div className="error-message">
        {error}
        <button type="button" onClick={onBack}>
          Назад к животным
        </button>
      </div>
    )
  }

  if (!animal) return null

  return (
    <div className="animal-details">
      <button
        type="button"
        className="secondary-button"
        onClick={onBack}
      >
        ← Назад к животным
      </button>

      <section className="animal-details-card">
        <div className="animal-details-heading">
          <div>
            <p className="eyebrow">ИНДИВИДУАЛЬНАЯ КАРТОЧКА</p>
            <h1>{animal.name || 'Без клички'}</h1>
            <p>Номер бирки: {animal.ear_tag}</p>
          </div>

          <span className="animal-status">
            {getStatusLabel(animal.status)}
          </span>
        </div>

        <div className="animal-details-grid">
          <div>
            <span>Порода</span>
            <strong>{animal.breed || '-'}</strong>
          </div>

          <div>
            <span>Дата рождения</span>
            <strong>{animal.birth_date || '-'}</strong>
          </div>

          <div>
            <span>Пол</span>
            <strong>{getSexLabel(animal.sex)}</strong>
          </div>

          <div>
            <span>Возраст</span>
            <strong>{calculateAge(animal.birth_date)}</strong>
          </div>
        </div>
      </section>

      <section className="animal-history-card">
        <div className="animal-history-heading">
          <div>
            <p className="eyebrow">ЗАПИСИ И СОБЫТИЯ</p>
            <h2>История животного</h2>
          </div>

          <span>
            {history.length} {getRecordWord(history.length)}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            История животного пока не содержит записей.
          </div>
        ) : (
          <div className="animal-history-list">
            {history.map((event, index) => (
              <article
                className="animal-history-item"
                key={`${event.event_type}-${event.date}-${index}`}
              >
                <div className="animal-history-icon">
                  {getEventIcon(event.event_type)}
                </div>

                <div className="animal-history-content">
                  <div className="animal-history-event-heading">
                    <strong>{event.title}</strong>
                    <time>{event.date}</time>
                  </div>

                  <p>{event.details}</p>

                  {event.event_type === 'milk' && event.data && (
                    <div className="animal-history-extra">
                      Жирность: {event.data.fat_percentage ?? '-'}% ·
                      Белок: {event.data.protein_percentage ?? '-'}%
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
