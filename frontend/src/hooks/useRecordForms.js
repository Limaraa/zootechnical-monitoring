import { useState } from 'react'

import {
  emptyAnimal,
  emptyFeed,
  emptyFeeding,
  emptyMilkRecord,
  emptyReproduction,
  emptyWeightRecord,
} from '../constants/appConstants'

const emptyRation = {
  name: '',
  description: '',
  items: [{ feed: '', quantity: '' }],
}

export function useRecordForms(activeSection, setSuccess) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')

  const [animalForm, setAnimalForm] = useState(emptyAnimal)
  const [feedForm, setFeedForm] = useState(emptyFeed)
  const [feedingForm, setFeedingForm] = useState(emptyFeeding)
  const [milkRecordForm, setMilkRecordForm] = useState(emptyMilkRecord)
  const [reproductionForm, setReproductionForm] = useState(emptyReproduction)
  const [weightRecordForm, setWeightRecordForm] = useState(emptyWeightRecord)
  const [rationForm, setRationForm] = useState(emptyRation)

  function openCreateForm() {
    setEditingId(null)
    setFormError('')
    setSuccess('')

    if (activeSection === 'animals') setAnimalForm(emptyAnimal)
    if (activeSection === 'feeds') setFeedForm(emptyFeed)
    if (activeSection === 'feedings') setFeedingForm(emptyFeeding)
    if (activeSection === 'milk-records') setMilkRecordForm(emptyMilkRecord)
    if (activeSection === 'reproduction') setReproductionForm(emptyReproduction)
    if (activeSection === 'weight-records') setWeightRecordForm(emptyWeightRecord)
    if (activeSection === 'rations') {
      setRationForm({
        ...emptyRation,
        items: [{ feed: '', quantity: '' }],
      })
    }

    setShowForm(true)
  }

  function prepareEdit(id, setter, data) {
    setEditingId(id)
    setter(data)
    setFormError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditAnimalForm(animal) {
    prepareEdit(animal.id, setAnimalForm, {
      ear_tag: animal.ear_tag,
      name: animal.name || '',
      breed: animal.breed,
      birth_date: animal.birth_date,
      sex: animal.sex,
      status: animal.status,
    })
  }

  function openEditFeedForm(feed) {
    prepareEdit(feed.id, setFeedForm, {
      name: feed.name,
      feed_type: feed.feed_type,
    })
  }

  function openEditFeedingForm(feeding) {
    prepareEdit(feeding.id, setFeedingForm, {
      animal: String(typeof feeding.animal === 'object' ? feeding.animal.id : feeding.animal),
      feed: String(typeof feeding.feed === 'object' ? feeding.feed.id : feeding.feed),
      quantity: feeding.quantity,
      feeding_date: feeding.feeding_date,
    })
  }

  function openEditMilkRecordForm(record) {
    prepareEdit(record.id, setMilkRecordForm, {
      animal: String(typeof record.animal === 'object' ? record.animal.id : record.animal),
      record_date: record.record_date,
      morning_yield: record.morning_yield,
      evening_yield: record.evening_yield,
      fat_percentage: record.fat_percentage ?? '',
      protein_percentage: record.protein_percentage ?? '',
    })
  }

  function openEditReproductionForm(record) {
    prepareEdit(record.id, setReproductionForm, {
      animal: String(typeof record.animal === 'object' ? record.animal.id : record.animal),
      event_type: record.event_type,
      event_date: record.event_date,
      result: record.result || '',
    })
  }

  function openEditWeightRecordForm(record) {
    prepareEdit(record.id, setWeightRecordForm, {
      animal: String(typeof record.animal === 'object' ? record.animal.id : record.animal),
      weight_date: record.weight_date,
      weight: record.weight,
    })
  }

  function openEditRationForm(ration) {
    prepareEdit(ration.id, setRationForm, {
      name: ration.name,
      description: ration.description || '',
      items: ration.items.map((item) => ({
        feed: String(typeof item.feed === 'object' ? item.feed.id : item.feed),
        quantity: item.quantity,
      })),
    })
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setAnimalForm(emptyAnimal)
    setFeedForm(emptyFeed)
    setFeedingForm(emptyFeeding)
    setMilkRecordForm(emptyMilkRecord)
    setReproductionForm(emptyReproduction)
    setWeightRecordForm(emptyWeightRecord)
    setRationForm({
      ...emptyRation,
      items: [{ feed: '', quantity: '' }],
    })
    setFormError('')
  }

  function createChangeHandler(setter) {
    return (event) => {
      const { name, value } = event.target
      setter((previous) => ({
        ...previous,
        [name]: value,
      }))
    }
  }

  const handleAnimalFormChange = createChangeHandler(setAnimalForm)
  const handleFeedFormChange = createChangeHandler(setFeedForm)
  const handleFeedingFormChange = createChangeHandler(setFeedingForm)
  const handleMilkRecordFormChange = createChangeHandler(setMilkRecordForm)
  const handleReproductionFormChange = createChangeHandler(setReproductionForm)
  const handleWeightRecordFormChange = createChangeHandler(setWeightRecordForm)
  const handleRationFormChange = createChangeHandler(setRationForm)

  function handleRationItemChange(index, field, value) {
    setRationForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }))
  }

  function addRationItem() {
    setRationForm((previous) => ({
      ...previous,
      items: [...previous.items, { feed: '', quantity: '' }],
    }))
  }

  function removeRationItem(index) {
    setRationForm((previous) => ({
      ...previous,
      items: previous.items.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  return {
    showForm,
    setShowForm,
    editingId,
    setEditingId,
    formError,
    setFormError,

    animalForm,
    feedForm,
    feedingForm,
    milkRecordForm,
    reproductionForm,
    weightRecordForm,
    rationForm,

    setAnimalForm,
    setFeedForm,
    setFeedingForm,
    setMilkRecordForm,
    setReproductionForm,
    setWeightRecordForm,
    setRationForm,

    openCreateForm,
    openEditAnimalForm,
    openEditFeedForm,
    openEditFeedingForm,
    openEditMilkRecordForm,
    openEditReproductionForm,
    openEditWeightRecordForm,
    openEditRationForm,
    closeForm,

    handleAnimalFormChange,
    handleFeedFormChange,
    handleFeedingFormChange,
    handleMilkRecordFormChange,
    handleReproductionFormChange,
    handleWeightRecordFormChange,
    handleRationFormChange,
    handleRationItemChange,
    addRationItem,
    removeRationItem,
  }
}
