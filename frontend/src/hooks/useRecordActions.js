import { API_URL, getErrorMessage } from '../services/api'

export function useRecordActions({
  token,
  editingId,
  animalForm,
  feedForm,
  feedingForm,
  milkRecordForm,
  reproductionForm,
  weightRecordForm,
  rationForm,
  closeForm,
  loadRecords,
  setFormError,
  setError,
  setSuccess,
  setSaving,
}) {
  async function saveRecord(event, section, form, successMessage, errorMessage) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setError('')
    setSuccess('')

    const url = editingId
      ? `${API_URL}${section}/${editingId}/`
      : `${API_URL}${section}/`

    const payload = { ...form }

    if ('animal' in payload && payload.animal !== '') {
      payload.animal = Number(payload.animal)
    }

    if ('feed' in payload && payload.feed !== '') {
      payload.feed = Number(payload.feed)
    }

    if (section === 'milk-records') {
      payload.fat_percentage = payload.fat_percentage === '' ? null : payload.fat_percentage
      payload.protein_percentage = payload.protein_percentage === '' ? null : payload.protein_percentage
    }

    try {
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = response.status === 204 ? {} : await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data, errorMessage))
      }

      closeForm()
      setSuccess(editingId ? 'Изменения сохранены.' : successMessage)
      await loadRecords()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const saveAnimal = (event) =>
    saveRecord(event, 'animals', animalForm, 'Животное добавлено.', 'Не удалось сохранить запись.')

  const saveFeed = (event) =>
    saveRecord(event, 'feeds', feedForm, 'Корм добавлен.', 'Не удалось сохранить корм.')

  const saveFeeding = (event) =>
    saveRecord(event, 'feedings', feedingForm, 'Запись кормления добавлена.', 'Не удалось сохранить запись кормления.')

  const saveMilkRecord = (event) =>
    saveRecord(event, 'milk-records', milkRecordForm, 'Запись об удое добавлена.', 'Не удалось сохранить запись об удое.')

  const saveReproduction = (event) =>
    saveRecord(event, 'reproduction', reproductionForm, 'Запись о воспроизводстве добавлена.', 'Не удалось сохранить запись о воспроизводстве.')

  const saveWeightRecord = (event) =>
    saveRecord(event, 'weight-records', weightRecordForm, 'Запись о взвешивании добавлена.', 'Не удалось сохранить запись о взвешивании.')

  async function saveRation(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setError('')
    setSuccess('')

    const payload = {
      name: rationForm.name.trim(),
      description: rationForm.description.trim(),
      items: rationForm.items.map((item) => ({
        feed: Number(item.feed),
        quantity: item.quantity,
      })),
    }

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}rations/${editingId}/`
          : `${API_URL}rations/`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const data = response.status === 204 ? {} : await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data, 'Не удалось сохранить рацион.'))
      }

      closeForm()
      setSuccess(editingId ? 'Рацион изменён.' : 'Рацион добавлен.')
      await loadRecords()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteRecord(record, section, confirmMessage, successMessage, errorMessage) {
    if (!window.confirm(confirmMessage)) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_URL}${section}/${record.id}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      })

      if (!response.ok) {
        let data = {}
        try {
          data = await response.json()
        } catch {
          data = {}
        }

        throw new Error(data.detail || errorMessage)
      }

      setSuccess(successMessage)
      await loadRecords()
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteAnimal = (animal) =>
    deleteRecord(animal, 'animals', `Удалить животное ${animal.ear_tag} (${animal.name || 'без клички'})?`, 'Животное удалено.', 'Не удалось удалить животное. Возможно, с ним связаны другие данные.')

  const deleteFeed = (feed) =>
    deleteRecord(feed, 'feeds', `Удалить корм «${feed.name}»?`, 'Корм удалён.', 'Не удалось удалить корм. Возможно, он уже используется в записях кормления.')

  const deleteFeeding = (record) =>
    deleteRecord(record, 'feedings', `Удалить запись кормления №${record.id}?`, 'Запись кормления удалена.', 'Не удалось удалить запись кормления.')

  const deleteMilkRecord = (record) =>
    deleteRecord(record, 'milk-records', `Удалить запись об удое №${record.id}?`, 'Запись об удое удалена.', 'Не удалось удалить запись об удое.')

  const deleteReproduction = (record) =>
    deleteRecord(record, 'reproduction', `Удалить запись о воспроизводстве №${record.id}?`, 'Запись о воспроизводстве удалена.', 'Не удалось удалить запись о воспроизводстве.')

  const deleteWeightRecord = (record) =>
    deleteRecord(record, 'weight-records', `Удалить запись о взвешивании №${record.id}?`, 'Запись о взвешивании удалена.', 'Не удалось удалить запись о взвешивании.')

  const deleteRation = (ration) =>
    deleteRecord(ration, 'rations', `Удалить рацион «${ration.name}»?`, 'Рацион удалён.', 'Не удалось удалить рацион.')

  return {
    saveAnimal,
    saveFeed,
    saveFeeding,
    saveMilkRecord,
    saveReproduction,
    saveWeightRecord,
    saveRation,
    deleteAnimal,
    deleteFeed,
    deleteFeeding,
    deleteMilkRecord,
    deleteReproduction,
    deleteWeightRecord,
    deleteRation,
  }
}
