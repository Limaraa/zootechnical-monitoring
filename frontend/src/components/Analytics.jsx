import { useEffect, useMemo, useState } from 'react'
import { loadMilkAnalytics } from '../services/analyticsApi'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const EMPTY_ARRAY = []

const COLORS = [
  '#34794a',
  '#75a984',
  '#b5cdb9',
  '#d5a85b',
  '#8da8bc',
  '#a58bb8',
]

const STATUS_LABELS = {
  active: 'Активные',
  inactive: 'Неактивные',
  sold: 'Проданные',
  deceased: 'Выбывшие',
  quarantine: 'Карантин',
}

const WEIGHT_COLORS = [
  '#34794a',
  '#d5a85b',
  '#75a984',
  '#8da8bc',
  '#a58bb8',
  '#c47f75',
  '#5e9b9b',
  '#a3a65c',
]

function getAnimal(data, id) {
  if (id && typeof id === 'object') return id

  return (data.animals ?? []).find(
    (animal) => animal.id === Number(id)
  )
}

function getAnimalLabel(data, id) {
  const animal = getAnimal(data, id)

  if (!animal) return `Животное №${id}`

  return animal.name
    ? `${animal.ear_tag} — ${animal.name}`
    : animal.ear_tag
}

function formatMonth(value) {
  if (!value) return ''

  const [year, month] = value.split('-')

  return new Date(Number(year), Number(month) - 1)
    .toLocaleDateString('ru-RU', {
      month: 'short',
      year: 'numeric',
    })
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(`${value}T00:00:00`)
    .toLocaleDateString('ru-RU')
}

function Metric({ title, value, description }) {
  return (
    <div className="analytics-metric">
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  )
}

function WeightTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="analytics-custom-tooltip">
      <strong>{formatDate(label)}</strong>

      {payload
        .filter((item) => item.value !== undefined)
        .map((item) => (
          <div key={item.dataKey}>
            <span
              style={{
                display: 'inline-block',
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: item.color,
                marginRight: 7,
              }}
            />
            {item.name}: {Number(item.value).toFixed(2)} кг
          </div>
        ))}
    </div>
  )
}

function StatusLabel({
  cx,
  cy,
  midAngle,
  outerRadius,
  name,
  percent,
}) {
  if (percent < 0.06) return null

  const RADIAN = Math.PI / 180
  const radius = outerRadius + 22

  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text
      x={x}
      y={y}
      fill="#526156"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      fontSize={11}
      fontWeight={600}
    >
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function Analytics({ data, loading, error, token }) {
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Индивидуальная молочная аналитика
  const [selectedMilkAnimal, setSelectedMilkAnimal] = useState('')
  const [selectedMilkYear, setSelectedMilkYear] = useState('2026')
  const [individualMilkData, setIndividualMilkData] = useState([])
  const [individualMilkLoading, setIndividualMilkLoading] = useState(false)
  const [individualMilkError, setIndividualMilkError] = useState('')

  const animals = data.animals ?? EMPTY_ARRAY
  const milkRecords = data.milkRecords ?? EMPTY_ARRAY
  const weightRecords = data.weightRecords ?? EMPTY_ARRAY
  const feedingRecords = data.feedings ?? EMPTY_ARRAY
  const reproductionRecords = data.reproduction ?? EMPTY_ARRAY
  const feeds = data.feeds ?? EMPTY_ARRAY

  // Загрузка месячной молочной продуктивности выбранного животного
  useEffect(() => {
    // Если животное не выбрано или нет токена, запрос не выполняется.
    // Состояние очищается непосредственно в обработчике выбора животного.
    if (!selectedMilkAnimal || !token) return

    let cancelled = false

    async function loadData() {
      setIndividualMilkLoading(true)
      setIndividualMilkError('')

      try {
        const result = await loadMilkAnalytics(
          token,
          selectedMilkAnimal,
          selectedMilkYear
        )

        if (!cancelled) {
          setIndividualMilkData(
            Array.isArray(result) ? result : []
          )
        }
      } catch (err) {
        if (!cancelled) {
          setIndividualMilkError(err.message)
          setIndividualMilkData([])
        }
      } finally {
        if (!cancelled) {
          setIndividualMilkLoading(false)
        }
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [selectedMilkAnimal, selectedMilkYear, token])

  const filtered = useMemo(() => {
    const inPeriod = (date) =>
      Boolean(date) &&
      (!dateFrom || date >= dateFrom) &&
      (!dateTo || date <= dateTo)

    return {
      milk: milkRecords.filter((item) =>
        inPeriod(item.record_date)
      ),
      weights: weightRecords.filter((item) =>
        inPeriod(item.weight_date)
      ),
      feedings: feedingRecords.filter((item) =>
        inPeriod(item.feeding_date)
      ),
      reproduction: reproductionRecords.filter((item) =>
        inPeriod(item.event_date)
      ),
    }
  }, [
    milkRecords,
    weightRecords,
    feedingRecords,
    reproductionRecords,
    dateFrom,
    dateTo,
  ])

  // Молочная продуктивность по месяцам
  const milkByMonth = useMemo(() => {
    const groups = {}

    filtered.milk.forEach((item) => {
      const month = item.record_date?.slice(0, 7)
      if (!month) return

      groups[month] = (groups[month] || 0) +
        Number(item.morning_yield || 0) +
        Number(item.evening_yield || 0)
    })

    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, value]) => ({
        month: formatMonth(month),
        yield: Number(value.toFixed(2)),
      }))
  }, [filtered.milk])

  // Динамика массы животных
  const weightChart = useMemo(() => {
    const groups = {}

    filtered.weights.forEach((item) => {
      const animal = getAnimal(data, item.animal)
      const animalId = animal?.id ?? item.animal
      const key = `animal_${animalId}`
      const label = getAnimalLabel(data, item.animal)
      const date = item.weight_date

      if (!date) return

      if (!groups[date]) {
        groups[date] = { date }
      }

      if (!groups[date][`${key}_sum`]) {
        groups[date][`${key}_sum`] = 0
        groups[date][`${key}_count`] = 0
      }

      groups[date][`${key}_sum`] += Number(item.weight || 0)
      groups[date][`${key}_count`] += 1
      groups[date][`${key}_label`] = label
    })

    const animalKeys = new Map()

    const chartData = Object.values(groups)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((group) => {
        const point = { date: group.date }

        Object.keys(group)
          .filter((key) => key.endsWith('_sum'))
          .forEach((sumKey) => {
            const key = sumKey.replace('_sum', '')
            const count = group[`${key}_count`]

            point[key] = Number(
              (group[sumKey] / count).toFixed(2)
            )

            animalKeys.set(
              key,
              group[`${key}_label`]
            )
          })

        return point
      })

    return {
      chartData,
      animalSeries: Array.from(
        animalKeys,
        ([key, name]) => ({
          key,
          name,
        })
      ),
    }
  }, [filtered.weights, data])

  // Использование кормов
  const feedingByFeed = useMemo(() => {
    const groups = {}

    filtered.feedings.forEach((item) => {
      const feedId = typeof item.feed === 'object'
        ? item.feed.id
        : item.feed

      const feed = feeds.find(
        (entry) => entry.id === Number(feedId)
      )

      const name = feed?.name || `Корм №${feedId}`

      groups[name] = (groups[name] || 0) +
        Number(item.quantity || 0)
    })

    return Object.entries(groups)
      .map(([name, quantity]) => ({
        name,
        quantity: Number(quantity.toFixed(2)),
      }))
      .sort((a, b) => b.quantity - a.quantity)
  }, [filtered.feedings, feeds])

  // Поголовье по статусам
  const animalsByStatus = useMemo(() => {
    const groups = {}

    animals.forEach((animal) => {
      const status = STATUS_LABELS[animal.status] ||
        animal.status || 'Не указан'

      groups[status] = (groups[status] || 0) + 1
    })

    return Object.entries(groups)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)
  }, [animals])

  // Основные показатели
  const totalMilk = filtered.milk.reduce(
    (sum, item) =>
      sum +
      Number(item.morning_yield || 0) +
      Number(item.evening_yield || 0),
    0
  )

  const averageMilkPerRecord = filtered.milk.length
    ? totalMilk / filtered.milk.length
    : 0

  const fatRecords = filtered.milk.filter(
    (item) =>
      item.fat_percentage !== null &&
      item.fat_percentage !== undefined &&
      item.fat_percentage !== ''
  )

  const averageFat = fatRecords.length
    ? fatRecords.reduce(
        (sum, item) => sum + Number(item.fat_percentage),
        0
      ) / fatRecords.length
    : null

  const proteinRecords = filtered.milk.filter(
    (item) =>
      item.protein_percentage !== null &&
      item.protein_percentage !== undefined &&
      item.protein_percentage !== ''
  )

  const averageProtein = proteinRecords.length
    ? proteinRecords.reduce(
        (sum, item) => sum + Number(item.protein_percentage),
        0
      ) / proteinRecords.length
    : null

  const totalFeed = filtered.feedings.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  )

  const individualMilkTotal = individualMilkData.reduce(
    (sum, item) => sum + Number(item.monthly_yield || 0),
    0
  )

  if (loading) {
    return (
      <div className="data-card">
        Загрузка аналитики...
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-message">
        {error}
      </div>
    )
  }

  return (
    <div className="analytics-page">
      <div className="analytics-toolbar">
        <div>
          <h2>Аналитика фермы</h2>
          <p>
            Сводные показатели и динамика зоотехнических данных
          </p>
        </div>

        <div className="analytics-date-filter">
          <label>
            Начало периода
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) =>
                setDateFrom(event.target.value)
              }
            />
          </label>

          <label>
            Конец периода
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) =>
                setDateTo(event.target.value)
              }
            />
          </label>

          <button
            type="button"
            className="analytics-reset-button"
            onClick={() => {
              setDateFrom('')
              setDateTo('')
            }}
          >
            Сбросить
          </button>
        </div>
      </div>

      <div className="analytics-metrics">
        <Metric
          title="Всего животных"
          value={animals.length}
          description="Записей в базе"
        />

        <Metric
          title="Молоко за период"
          value={`${totalMilk.toFixed(1)} л`}
          description={`${filtered.milk.length} записей о надое`}
        />

        <Metric
          title="Средний надой на запись"
          value={`${averageMilkPerRecord.toFixed(1)} л`}
          description="Среднее утреннего и вечернего надоя на одну запись"
        />

        <Metric
          title="Средняя жирность"
          value={
            averageFat === null
              ? '—'
              : `${averageFat.toFixed(2)}%`
          }
          description={`${fatRecords.length} записей с данными`}
        />

        <Metric
          title="Среднее содержание белка"
          value={
            averageProtein === null
              ? '—'
              : `${averageProtein.toFixed(2)}%`
          }
          description={`${proteinRecords.length} записей с данными`}
        />

        <Metric
          title="Расход кормов"
          value={`${totalFeed.toFixed(2)} кг`}
          description={`${filtered.feedings.length} записей кормления`}
        />
      </div>

      {/* Индивидуальная молочная продуктивность */}
      <section className="analytics-chart-card individual-milk-card">
        <h3>Молочная продуктивность отдельного животного</h3>
        <p>Месячная динамика надоев выбранного животного</p>

        <div className="analytics-date-filter individual-milk-filter">
          <label>
            Животное
            <select
              value={selectedMilkAnimal}
              onChange={(event) => {
                setSelectedMilkAnimal(event.target.value)
                setIndividualMilkData([])
                setIndividualMilkError('')
                setIndividualMilkLoading(false)
              }}
            >
              <option value="">Выберите животное</option>

              {animals.map((animal) => (
                <option key={animal.id} value={animal.id}>
                  {animal.ear_tag} — {animal.name || 'Без клички'}
                </option>
              ))}
            </select>
          </label>

          <label>
            Год
            <select
              value={selectedMilkYear}
              onChange={(event) =>
                setSelectedMilkYear(event.target.value)
              }
            >
              {Array.from({ length: 7 }, (_, index) => {
                const year = 2024 + index

                return (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                )
              })}
            </select>
          </label>
        </div>

        {individualMilkLoading && (
          <p>Загрузка молочной продуктивности...</p>
        )}

        {individualMilkError && (
          <div className="error-message">
            {individualMilkError}
          </div>
        )}

        {!individualMilkLoading &&
          !individualMilkError &&
          selectedMilkAnimal &&
          individualMilkData.length > 0 && (
            <>
              <div className="analytics-metrics individual-milk-metrics">
                <Metric
                  title="Общий надой за год"
                  value={`${individualMilkTotal.toFixed(2)} л`}
                  description={`${selectedMilkYear} год`}
                />

                <Metric
                  title="Количество записей"
                  value={individualMilkData.reduce(
                    (sum, item) =>
                      sum + Number(item.records_count || 0),
                    0
                  )}
                  description="Записей молочной продуктивности"
                />
              </div>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={individualMilkData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                  />
                  <YAxis />
                  <Tooltip
                    labelFormatter={formatMonth}
                    formatter={(value) => [
                      `${Number(value).toFixed(2)} л`,
                      'Месячный надой',
                    ]}
                  />
                  <Legend />
                  <Bar
                    dataKey="monthly_yield"
                    name="Месячный надой, л"
                    fill="#34794a"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={72}
                  />
                </BarChart>
              </ResponsiveContainer>

            </>
          )}

        {!individualMilkLoading &&
          !individualMilkError &&
          selectedMilkAnimal &&
          individualMilkData.length === 0 && (
            <p className="analytics-empty">
              Нет записей о молочной продуктивности за выбранный год.
            </p>
          )}

        {!selectedMilkAnimal && (
          <p className="analytics-empty">
            Выберите животное для просмотра показателей.
          </p>
        )}
      </section>

      <div className="analytics-grid">
        {/* Молочная продуктивность */}
        <section className="analytics-chart-card">
          <h3>Молочная продуктивность</h3>
          <p>Суммарный надой по месяцам, литры</p>

          {milkByMonth.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={milkByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="yield"
                  name="Надой, л"
                  fill="#34794a"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="analytics-empty">
              Нет данных за выбранный период
            </p>
          )}
        </section>

        {/* Динамика массы */}
        <section className="analytics-chart-card">
          <h3>Динамика массы животных</h3>
          <p>
            Средняя масса каждого животного по датам взвешивания, кг
          </p>

          {weightChart.chartData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={weightChart.chartData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  minTickGap={25}
                />
                <YAxis />
                <Tooltip content={<WeightTooltip />} />
                <Legend />

                {weightChart.animalSeries.map(
                  (animal, index) => (
                    <Line
                      key={animal.key}
                      type="monotone"
                      dataKey={animal.key}
                      name={animal.name}
                      stroke={
                        WEIGHT_COLORS[
                          index % WEIGHT_COLORS.length
                        ]
                      }
                      strokeWidth={2.5}
                      connectNulls
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  )
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="analytics-empty">
              Нет данных за выбранный период
            </p>
          )}
        </section>

        {/* Использование кормов */}
        <section className="analytics-chart-card">
          <h3>Использование кормов</h3>
          <p>
            Суммарное количество по видам кормов, кг
          </p>

          {feedingByFeed.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={feedingByFeed}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar
                  dataKey="quantity"
                  name="Количество, кг"
                  fill="#75a984"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="analytics-empty">
              Нет данных за выбранный период
            </p>
          )}
        </section>

        {/* Поголовье */}
        <section className="analytics-chart-card">
          <h3>Поголовье по статусам</h3>
          <p>Распределение животных на ферме</p>

          {animalsByStatus.length ? (
            <>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={animalsByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={StatusLabel}
                    labelLine={false}
                  >
                    {animalsByStatus.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${value} животных`,
                      name,
                    ]}
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>

              <div className="analytics-status-list">
                {animalsByStatus.map((item, index) => (
                  <div
                    className="analytics-status-item"
                    key={item.name}
                  >
                    <span
                      className="analytics-status-dot"
                      style={{
                        background: COLORS[index % COLORS.length],
                      }}
                    />

                    <span>{item.name}</span>
                    <strong>{item.value}</strong>

                    <small>
                      {animals.length
                        ? (
                            (item.value / animals.length) * 100
                          ).toFixed(1)
                        : '0.0'}%
                    </small>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="analytics-empty">
              Нет зарегистрированных животных
            </p>
          )}
        </section>
      </div>

      {/* Воспроизводство */}
      <section className="analytics-summary">
        <h3>Воспроизводство за период</h3>

        <div className="analytics-summary-values">
          <div>
            <strong>
              {filtered.reproduction.filter(
                (item) => item.event_type === 'insemination'
              ).length}
            </strong>
            <span>Осеменений</span>
          </div>

          <div>
            <strong>
              {filtered.reproduction.filter(
                (item) => item.event_type === 'calving'
              ).length}
            </strong>
            <span>Отёлов</span>
          </div>

          <div>
            <strong>{filtered.weights.length}</strong>
            <span>Взвешиваний</span>
          </div>
        </div>
      </section>
    </div>
  )
}
