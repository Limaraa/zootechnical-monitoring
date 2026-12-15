import { useMemo, useState } from 'react'
import './WeightComparison.css'

export default function WeightComparison({
  animals = [],
  weightRecords = [],
}) {
  const [animalId, setAnimalId] = useState('')
  const [firstPeriodFrom, setFirstPeriodFrom] = useState('')
  const [firstPeriodTo, setFirstPeriodTo] = useState('')
  const [secondPeriodFrom, setSecondPeriodFrom] = useState('')
  const [secondPeriodTo, setSecondPeriodTo] = useState('')

  const comparison = useMemo(() => {
    if (
      !animalId ||
      !firstPeriodFrom ||
      !firstPeriodTo ||
      !secondPeriodFrom ||
      !secondPeriodTo
    ) {
      return null
    }

    if (
      firstPeriodFrom > firstPeriodTo ||
      secondPeriodFrom > secondPeriodTo
    ) {
      return null
    }

    const records = weightRecords.filter((record) => {
      const id =
        typeof record.animal === 'object' &&
        record.animal !== null
          ? record.animal.id
          : record.animal

      return Number(id) === Number(animalId)
    })

    function calculateAverage(from, to) {
      const periodRecords = records.filter(
        (record) =>
          record.weight_date >= from &&
          record.weight_date <= to
      )

      if (!periodRecords.length) {
        return {
          average: null,
          count: 0,
        }
      }

      const total = periodRecords.reduce(
        (sum, record) => sum + Number(record.weight),
        0
      )

      return {
        average: total / periodRecords.length,
        count: periodRecords.length,
      }
    }

    const first = calculateAverage(
      firstPeriodFrom,
      firstPeriodTo
    )

    const second = calculateAverage(
      secondPeriodFrom,
      secondPeriodTo
    )

    const difference =
      first.average !== null &&
      second.average !== null
        ? second.average - first.average
        : null

    const percentage =
      difference !== null && first.average !== 0
        ? (difference / first.average) * 100
        : null

    return {
      first,
      second,
      difference,
      percentage,
    }
  }, [
    animalId,
    firstPeriodFrom,
    firstPeriodTo,
    secondPeriodFrom,
    secondPeriodTo,
    weightRecords,
  ])

  function resetComparison() {
    setAnimalId('')
    setFirstPeriodFrom('')
    setFirstPeriodTo('')
    setSecondPeriodFrom('')
    setSecondPeriodTo('')
  }

  return (
    <section className="weight-comparison-card">
      <div className="weight-comparison-heading">
        <h3>Сравнение массы за разные периоды</h3>
      </div>

      <div className="weight-comparison-controls">
        <label>
          Животное

          <select
            value={animalId}
            onChange={(event) => setAnimalId(event.target.value)}
          >
            <option value="">Выберите животное</option>

            {animals.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.ear_tag}
                {animal.name ? ` - ${animal.name}` : ''}
              </option>
            ))}
          </select>
        </label>

        <div className="weight-period">
          <h4>Первый период</h4>

          <label>
            С даты
            <input
              type="date"
              value={firstPeriodFrom}
              max={firstPeriodTo || undefined}
              onChange={(event) =>
                setFirstPeriodFrom(event.target.value)
              }
            />
          </label>

          <label>
            По дату
            <input
              type="date"
              value={firstPeriodTo}
              min={firstPeriodFrom || undefined}
              onChange={(event) =>
                setFirstPeriodTo(event.target.value)
              }
            />
          </label>
        </div>

        <div className="weight-period">
          <h4>Второй период</h4>

          <label>
            С даты
            <input
              type="date"
              value={secondPeriodFrom}
              max={secondPeriodTo || undefined}
              onChange={(event) =>
                setSecondPeriodFrom(event.target.value)
              }
            />
          </label>

          <label>
            По дату
            <input
              type="date"
              value={secondPeriodTo}
              min={secondPeriodFrom || undefined}
              onChange={(event) =>
                setSecondPeriodTo(event.target.value)
              }
            />
          </label>
        </div>
      </div>

      {comparison && (
        <div className="weight-comparison-results">
          <div className="weight-result">
            <span>Средняя масса — первый период</span>

            <strong>
              {comparison.first.average === null
                ? 'Нет данных'
                : `${comparison.first.average.toFixed(2)} кг`}
            </strong>

            <small>
              Записей: {comparison.first.count}
            </small>
          </div>

          <div className="weight-result">
            <span>Средняя масса — второй период</span>

            <strong>
              {comparison.second.average === null
                ? 'Нет данных'
                : `${comparison.second.average.toFixed(2)} кг`}
            </strong>

            <small>
              Записей: {comparison.second.count}
            </small>
          </div>

          {comparison.difference !== null && (
            <div className="weight-result">
              <span>Изменение средней массы</span>

              <strong>
                {comparison.difference > 0 ? '+' : ''}
                {comparison.difference.toFixed(2)} кг
              </strong>

              <small>
                {comparison.percentage === null
                  ? 'Процент не рассчитан'
                  : `${comparison.percentage > 0 ? '+' : ''}${comparison.percentage.toFixed(2)}%`}
              </small>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        className="analytics-reset-button"
        onClick={resetComparison}
      >
        Сбросить сравнение
      </button>
    </section>
  )
}
