export default function DataTable({
  activeSection,
  columns,
  records,
  loading,
  error,
  getCellValue,
  onOpenAnimalDetails,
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
  role,
}) {
  const canEdit = (
    role === 'Administrator' ||
    (role === 'Zootechnician' && activeSection !== 'feeds')
  )

  const getDisplayCellValue = (record, key) => {
    if (activeSection === 'animals' && key === 'sex') {
      const sexLabels = {
        female: 'Женский',
        male: 'Мужской',
      }

      return sexLabels[record.sex] || getCellValue(record, key)
    }

    if (activeSection === 'animals' && key === 'status') {
      const statusLabels = {
        active: 'Активный',
        inactive: 'Неактивный',
      }

      return statusLabels[record.status] || getCellValue(record, key)
    }

    if (activeSection === 'rations' && key === 'items') {
      return record.items?.map((item) =>
        `${item.feed_name || `Корм №${item.feed}`} - ${item.quantity} кг`
      ).join(', ') || '-'
    }

    return getCellValue(record, key)
  }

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
            {(activeSection === 'animals' || canEdit) && (
              <th>Действия</th>
            )}
          </tr>
        </thead>

        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              {columns[activeSection].map(([key]) => (
                <td key={key}>
                  {getDisplayCellValue(record, key)}
                </td>
              ))}

              {(activeSection === 'animals' || canEdit) && (
                <td>
                  {activeSection === 'animals' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => onOpenAnimalDetails(record)}
                      >
                        Карточка
                      </button>{' '}

                      {canEdit && (
                        <>
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => openEditAnimalForm(record)}
                          >
                            Изменить
                          </button>{' '}

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => deleteAnimal(record)}
                          >
                            Удалить
                          </button>
                        </>
                      )}
                    </>
                  )}

                  {activeSection === 'feeds' && role === 'Administrator' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditFeedForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteFeed(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}

                  {activeSection === 'feedings' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditFeedingForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteFeeding(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}

                  {activeSection === 'milk-records' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditMilkRecordForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteMilkRecord(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}

                  {activeSection === 'reproduction' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditReproductionForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteReproduction(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}

                  {activeSection === 'weight-records' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditWeightRecordForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteWeightRecord(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}

                  {activeSection === 'rations' && (
                    <>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditRationForm(record)}
                      >
                        Изменить
                      </button>{' '}
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteRation(record)}
                      >
                        Удалить
                      </button>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
