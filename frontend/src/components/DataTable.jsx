export default function DataTable({
  activeSection,
  columns,
  records,
  loading,
  error,
  getCellValue,
  openEditAnimalForm,
  openEditFeedForm,
  openEditFeedingForm,
  openEditMilkRecordForm,
  openEditReproductionForm,
  openEditWeightRecordForm,
  openEditRationForm,
  deleteAnimal,
  deleteFeed,
  deleteFeeding,
  deleteMilkRecord,
  deleteReproduction,
  deleteWeightRecord,
  deleteRation,
}) {
  if (loading) {
    return <div className="empty-state">Загрузка данных...</div>
  }

  if (error) return null

  if (records.length === 0) {
    return (
      <div className="empty-state">
        <span>📋</span>
        <strong>Записей пока нет</strong>
        <p>Добавленные данные появятся в этом разделе.</p>
      </div>
    )
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {columns[activeSection].map(([key, title]) => (
              <th key={key}>{title}</th>
            ))}
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              {columns[activeSection].map(([key]) => (
                <td key={key}>
                  {activeSection === 'rations' && key === 'items'
                    ? record.items?.map((item) =>
                        `${item.feed_name || `Корм №${item.feed}`} — ${item.quantity} кг`
                      ).join(', ') || '-'
                    : getCellValue(record, key)}
                </td>
              ))}

              <td>
                {activeSection === 'animals' && (
                  <>
                    <button type="button" onClick={() => openEditAnimalForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteAnimal(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'feeds' && (
                  <>
                    <button type="button" onClick={() => openEditFeedForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteFeed(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'feedings' && (
                  <>
                    <button type="button" onClick={() => openEditFeedingForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteFeeding(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'milk-records' && (
                  <>
                    <button type="button" onClick={() => openEditMilkRecordForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteMilkRecord(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'reproduction' && (
                  <>
                    <button type="button" onClick={() => openEditReproductionForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteReproduction(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'weight-records' && (
                  <>
                    <button type="button" onClick={() => openEditWeightRecordForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteWeightRecord(record)}>Удалить</button>
                  </>
                )}

                {activeSection === 'rations' && (
                  <>
                    <button type="button" onClick={() => openEditRationForm(record)}>Изменить</button>{' '}
                    <button type="button" onClick={() => deleteRation(record)}>Удалить</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
