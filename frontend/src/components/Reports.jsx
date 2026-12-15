import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import html2pdf from 'html2pdf.js'

const reportTypes = [
  { id: 'animals', title: 'Поголовье животных' },
  { id: 'milkRecords', title: 'Молочная продуктивность' },
  { id: 'feedings', title: 'Кормление' },
  { id: 'reproduction', title: 'Воспроизводство' },
  { id: 'weightRecords', title: 'Взвешивание' },
]

const columns = {
  animals: [
    ['ear_tag', 'Инвентарный номер'],
    ['name', 'Кличка'],
    ['breed', 'Порода'],
    ['birth_date', 'Дата рождения'],
    ['sex', 'Пол'],
    ['status', 'Статус'],
  ],
  milkRecords: [
    ['animal_name', 'Животное'],
    ['record_date', 'Дата'],
    ['morning_yield', 'Утренний надой, л'],
    ['evening_yield', 'Вечерний надой, л'],
    ['daily_yield', 'Суточный надой, л'],
    ['fat_percentage', 'Жирность, %'],
    ['protein_percentage', 'Белок, %'],
  ],
  feedings: [
    ['animal_name', 'Животное'],
    ['feed_name', 'Корм'],
    ['quantity', 'Количество, кг'],
    ['feeding_date', 'Дата кормления'],
  ],
  reproduction: [
    ['animal_name', 'Животное'],
    ['event_type', 'Событие'],
    ['event_date', 'Дата'],
    ['result', 'Результат'],
  ],
  weightRecords: [
    ['animal_name', 'Животное'],
    ['weight_date', 'Дата'],
    ['weight', 'Масса, кг'],
  ],
}

function getAnimalName(id, animals) {
  const animal = animals.find(
    (item) => item.id === Number(id)
  )

  if (!animal) return `Животное №${id}`

  return animal.name
    ? `${animal.name} (${animal.ear_tag})`
    : animal.ear_tag
}

function getFeedName(id, feeds) {
  return (
    feeds.find((item) => item.id === Number(id))?.name ||
    `Корм №${id}`
  )
}

function prepareRows(type, data) {
  const records = data[type] || []

  return records.map((item) => {
    const row = { ...item }

    if (type !== 'animals') {
      row.animal_name = getAnimalName(
        item.animal,
        data.animals || []
      )
    }

    if (type === 'feedings') {
      row.feed_name = getFeedName(
        item.feed,
        data.feeds || []
      )
    }

    if (type === 'milkRecords') {
      row.daily_yield =
        Number(item.morning_yield || 0) +
        Number(item.evening_yield || 0)
    }

    if (type === 'reproduction') {
      row.event_type =
        item.event_type === 'insemination'
          ? 'Осеменение'
          : item.event_type === 'calving'
            ? 'Отёл'
            : item.event_type
    }

    if (type === 'animals') {
      row.sex = {
        female: 'Женский',
        male: 'Мужской',
      }[item.sex] || item.sex

      row.status = {
        active: 'Активный',
        inactive: 'Неактивный',
        sold: 'Продан',
        deceased: 'Выбыл',
        quarantine: 'Карантин',
      }[item.status] || item.status
    }

    return row
  })
}

export default function Reports({ data, loading, error }) {
  const [reportType, setReportType] = useState('animals')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [pdfGenerating, setPdfGenerating] = useState(false)

  const report = useMemo(() => {
    const rows = prepareRows(reportType, data)

    const dateField = {
      milkRecords: 'record_date',
      feedings: 'feeding_date',
      reproduction: 'event_date',
      weightRecords: 'weight_date',
    }[reportType]

    const filteredRows = dateField
      ? rows.filter(
          (item) =>
            (!dateFrom || item[dateField] >= dateFrom) &&
            (!dateTo || item[dateField] <= dateTo)
        )
      : rows

    return filteredRows.map((item) => {
      const result = {}

      columns[reportType].forEach(([field, title]) => {
        result[title] = item[field] ?? '—'
      })

      return result
    })
  }, [reportType, data, dateFrom, dateTo])

  const selectedTitle = reportTypes.find(
    (item) => item.id === reportType
  )?.title

  function exportExcel() {
    if (!report.length) return

    const worksheet = XLSX.utils.json_to_sheet(report)

    worksheet['!cols'] = Object.keys(report[0]).map((key) => ({
      wch: Math.max(
        16,
        key.length,
        ...report.map((row) =>
          String(row[key] ?? '').length
        )
      ),
    }))

    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Отчёт'
    )

    XLSX.writeFile(
      workbook,
      'Отчет_зоомониторинг.xlsx'
    )
  }

  async function exportPdf() {
    const element = document.getElementById('report-document')

    if (!element || !report.length || pdfGenerating) return

    setPdfGenerating(true)

    try {
      const options = {
        margin: [10, 8, 10, 8],
        filename: `Отчет_${reportType}_${new Date().toISOString().slice(0, 10)}.pdf`,
        image: {
          type: 'jpeg',
          quality: 0.98,
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          windowWidth: element.scrollWidth,
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'landscape',
        },
        pagebreak: {
          mode: ['css', 'legacy'],
          avoid: ['tr', 'th'],
        },
      }

      await html2pdf()
        .set(options)
        .from(element)
        .save()
    } catch (pdfError) {
      console.error(
        'Ошибка формирования PDF:',
        pdfError
      )

      window.alert(
        'Не удалось сформировать PDF. Попробуйте ещё раз.'
      )
    } finally {
      setPdfGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="data-card">
        Загрузка отчётов...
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
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h2>Отчёты фермы</h2>
          <p>
            Формирование отчётов по зоотехническим показателям
          </p>
        </div>
      </div>

      <section className="reports-filters">
        <label>
          Вид отчёта

          <select
            value={reportType}
            onChange={(event) =>
              setReportType(event.target.value)
            }
          >
            {reportTypes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>

        {reportType !== 'animals' && (
          <>
            <label>
              Начало периода

              <input
                type="date"
                value={dateFrom}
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
                onChange={(event) =>
                  setDateTo(event.target.value)
                }
              />
            </label>
          </>
        )}

        <button
          type="button"
          className="logout-button"
          onClick={() => {
            setDateFrom('')
            setDateTo('')
          }}
        >
          Сбросить
        </button>
      </section>

      {/* Кнопки экспорта находятся над таблицей */}
      <div className="reports-actions">
        <button
          type="button"
          className="login-button"
          onClick={exportExcel}
          disabled={!report.length}
        >
          <span>↓</span> Скачать Excel
        </button>

        <button
          type="button"
          className="reports-pdf-button"
          onClick={exportPdf}
          disabled={!report.length || pdfGenerating}
        >
          {pdfGenerating
            ? 'Формирование PDF...'
            : '↓ Скачать PDF'}
        </button>
      </div>

      <section
        className="reports-document"
        id="report-document"
      >
        <div className="reports-document-heading">
          <div>
            <h3>{selectedTitle}</h3>

            <p>
              Информационная система мониторинга
              зоотехнических показателей
            </p>

            <p>
              Период: {dateFrom || 'за всё время'} —{' '}
              {dateTo || 'по настоящее время'}
            </p>
          </div>

          <span className="reports-count">
            Записей: {report.length}
          </span>
        </div>

        {report.length ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {Object.keys(report[0]).map((heading) => (
                    <th key={heading}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {report.map((row, index) => (
                  <tr key={index}>
                    {Object.values(row).map(
                      (value, cellIndex) => (
                        <td key={cellIndex}>
                          {String(value)}
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="reports-empty">
            По выбранным параметрам записей нет.
          </p>
        )}
      </section>
    </div>
  )
}
