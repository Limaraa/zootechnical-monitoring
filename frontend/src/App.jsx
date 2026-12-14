import React from 'react'
import './App.css'

import { sections, columns } from './constants/appConstants'

import { useAuth } from './hooks/useAuth'
import { useRecords } from './hooks/useRecords'
import { useRecordForms } from './hooks/useRecordForms'
import { useRecordActions } from './hooks/useRecordActions'

import LoginPage from './components/LoginPage'
import Sidebar from './components/Sidebar'
import Users from './components/Users'
import DataTable from './components/DataTable'

import AnimalForm from './components/AnimalForm'
import FeedForm from './components/FeedForm'
import FeedingForm from './components/FeedingForm'
import MilkRecordForm from './components/MilkRecordForm'
import ReproductionForm from './components/ReproductionForm'
import WeightRecordForm from './components/WeightRecordForm'
import RationForm from './components/RationForm'

import Analytics from './components/Analytics'
import Reports from './components/Reports'
import { loadAnalyticsData } from './services/analyticsApi'

function App() {
  const auth = useAuth()

  const [activeSection, setActiveSection] = React.useState('animals')
  const [success, setSuccess] = React.useState('')
  const [errorMessage, setErrorMessage] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  const [analyticsData, setAnalyticsData] = React.useState(null)
  const [analyticsLoading, setAnalyticsLoading] = React.useState(false)
  const [analyticsError, setAnalyticsError] = React.useState('')

  const navigationSections = [
    ...sections,
    { id: 'analytics', title: 'Аналитика', icon: '📊' },
    { id: 'reports', title: 'Отчёты', icon: '📑' },
  ]

  const recordsData = useRecords(
    activeSection === 'users' ? '' : auth.token,
    activeSection
  )
  const forms = useRecordForms(activeSection, setSuccess)

  const actions = useRecordActions({
    token: auth.token,
    editingId: forms.editingId,
    animalForm: forms.animalForm,
    feedForm: forms.feedForm,
    feedingForm: forms.feedingForm,
    milkRecordForm: forms.milkRecordForm,
    reproductionForm: forms.reproductionForm,
    weightRecordForm: forms.weightRecordForm,
    rationForm: forms.rationForm,
    closeForm: forms.closeForm,
    loadRecords: recordsData.loadRecords,
    setFormError: forms.setFormError,
    setError: setErrorMessage,
    setSuccess,
    setSaving,
  })

  const currentSection = navigationSections.find(
    (section) => section.id === activeSection
  )

  React.useEffect(() => {
    if (
      !auth.token ||
      !['analytics', 'reports'].includes(activeSection)
    ) {
      return
    }

    let cancelled = false

    async function loadData() {
      setAnalyticsLoading(true)
      setAnalyticsError('')

      try {
        const result = await loadAnalyticsData(auth.token)

        if (!cancelled) {
          setAnalyticsData(result)
        }
      } catch (error) {
        if (!cancelled) {
          setAnalyticsError(error.message)
        }
      } finally {
        if (!cancelled) {
          setAnalyticsLoading(false)
        }
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [auth.token, activeSection])

  function logout() {
    auth.logout()
    recordsData.setRecords([])
    recordsData.setAnimals([])
    recordsData.setFeeds([])
    setAnalyticsData(null)
    setAnalyticsError('')
    setActiveSection('animals')
    forms.closeForm()
    setSuccess('')
    setErrorMessage('')
  }

  function getAnimalLabel(animalId) {
    const animal = recordsData.animals.find(
      (item) => item.id === Number(animalId)
    )

    if (!animal) return `Животное №${animalId}`

    return animal.name
      ? `${animal.ear_tag} - ${animal.name}`
      : animal.ear_tag
  }

  function getFeedLabel(feedId) {
    const feed = recordsData.feeds.find(
      (item) => item.id === Number(feedId)
    )

    return feed ? feed.name : `Корм №${feedId}`
  }

  function getCellValue(record, key) {
    const value = record[key]

    if (value === null || value === undefined || value === '') {
      return '-'
    }

    if (
      ['feedings', 'milk-records', 'reproduction', 'weight-records'].includes(activeSection) &&
      key === 'animal'
    ) {
      return getAnimalLabel(
        typeof value === 'object' ? value.id : value
      )
    }

    if (activeSection === 'feedings' && key === 'feed') {
      return getFeedLabel(
        typeof value === 'object' ? value.id : value
      )
    }

    if (activeSection === 'reproduction' && key === 'event_type') {
      return {
        insemination: 'Осеменение',
        calving: 'Отёл',
      }[value] || value
    }

    if (typeof value === 'object') {
      return value.name || value.ear_tag || value.id
    }

    return String(value)
  }

  if (!auth.token) {
    return (
      <LoginPage
        username={auth.username}
        setUsername={auth.setUsername}
        password={auth.password}
        setPassword={auth.setPassword}
        loginError={auth.loginError}
        handleLogin={auth.handleLogin}
      />
    )
  }

  const addButtonTitles = {
    animals: '+ Добавить животное',
    feeds: '+ Добавить корм',
    rations: '+ Добавить рацион',
    feedings: '+ Добавить кормление',
    'milk-records': '+ Добавить запись об удое',
    reproduction: '+ Добавить запись о воспроизводстве',
    'weight-records': '+ Добавить запись о взвешивании',
  }

  const isAnalyticsSection =
    activeSection === 'analytics' || activeSection === 'reports'

  return (
    <div className="app-layout">
      <Sidebar
        role={auth.role}
        sections={navigationSections}
        activeSection={activeSection}
        setActiveSection={(section) => {
          setActiveSection(section)
          forms.closeForm()
          setSuccess('')
          setErrorMessage('')
          recordsData.setError('')
          setAnalyticsError('')
        }}
        closeForm={forms.closeForm}
        setSuccess={setSuccess}
        setError={setErrorMessage}
        logout={logout}
      />

      <main className="main-content">
        <header className="topbar">
          <span>Мониторинг фермы</span>
          <span className="user-label">
            Пользователь: {auth.username}
          </span>
        </header>

        <section className="page-content">

          {activeSection === 'users' ? (
            auth.role === 'Administrator' ? (
              <Users
                token={auth.token}
                currentUser={auth.user}
              />
            ) : (
              <div className="error-message">
                Недостаточно прав доступа.
              </div>
            )
          ) : isAnalyticsSection ? (
            <>
              {analyticsError && (
                <div className="error-message">
                  {analyticsError}
                </div>
              )}

              {analyticsLoading && !analyticsData && (
                <div className="data-card">
                  Загрузка данных...
                </div>
              )}

              {analyticsData && (
                <>
                  {activeSection === 'analytics' && (
                    <Analytics
                      data={analyticsData}
                      loading={analyticsLoading}
                      error={analyticsError}
                    />
                  )}

                  {activeSection === 'reports' && (
                    <Reports
                      data={analyticsData}
                      loading={analyticsLoading}
                      error={analyticsError}
                    />
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p>
                  <h1>{currentSection?.title}</h1>
                  <p className="page-description">
                    Просмотр и мониторинг зоотехнических показателей
                  </p>
                </div>

                <div className="record-count">
                  <strong>{recordsData.records.length}</strong>
                  <span>Записей</span>
                </div>
              </div>

              <section className="data-card">
                <div className="card-heading">
                  <div>
                    <h2>Список записей</h2>
                  </div>

                  {columns[activeSection] &&
                    (
                      auth.role === 'Administrator' ||
                       (
                        auth.role === 'Zootechnician' &&
                        activeSection !== 'feeds'
                      )
                    ) && (
                    <button
                    className="login-button"
                    type="button"
                    onClick={forms.openCreateForm}
                    >
                      {addButtonTitles[activeSection]}
                    </button>
                  )}

                </div>

                {success && (
                  <div className="success-message">{success}</div>
                )}

                {(errorMessage || recordsData.error) && (
                  <div className="error-message">
                    {errorMessage || recordsData.error}
                  </div>
                )}

                {forms.showForm && activeSection === 'animals' && (
                  <AnimalForm
                    animalForm={forms.animalForm}
                    handleAnimalFormChange={forms.handleAnimalFormChange}
                    saveAnimal={actions.saveAnimal}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'feeds' && (
                  <FeedForm
                    feedForm={forms.feedForm}
                    handleFeedFormChange={forms.handleFeedFormChange}
                    saveFeed={actions.saveFeed}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'rations' && (
                  <RationForm
                    rationForm={forms.rationForm}
                    feeds={recordsData.feeds}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    handleRationFormChange={forms.handleRationFormChange}
                    handleRationItemChange={forms.handleRationItemChange}
                    addRationItem={forms.addRationItem}
                    removeRationItem={forms.removeRationItem}
                    saveRation={actions.saveRation}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'feedings' && (
                  <FeedingForm
                    feedingForm={forms.feedingForm}
                    animals={recordsData.animals}
                    feeds={recordsData.feeds}
                    handleFeedingFormChange={forms.handleFeedingFormChange}
                    saveFeeding={actions.saveFeeding}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'milk-records' && (
                  <MilkRecordForm
                    milkRecordForm={forms.milkRecordForm}
                    animals={recordsData.animals}
                    handleMilkRecordFormChange={forms.handleMilkRecordFormChange}
                    saveMilkRecord={actions.saveMilkRecord}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'reproduction' && (
                  <ReproductionForm
                    reproductionForm={forms.reproductionForm}
                    animals={recordsData.animals}
                    handleReproductionFormChange={forms.handleReproductionFormChange}
                    saveReproduction={actions.saveReproduction}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                {forms.showForm && activeSection === 'weight-records' && (
                  <WeightRecordForm
                    weightRecordForm={forms.weightRecordForm}
                    animals={recordsData.animals}
                    handleWeightRecordFormChange={forms.handleWeightRecordFormChange}
                    saveWeightRecord={actions.saveWeightRecord}
                    editingId={forms.editingId}
                    formError={forms.formError}
                    saving={saving}
                    closeForm={forms.closeForm}
                  />
                )}

                <DataTable
                  activeSection={activeSection}
                  role={auth.role}
                  columns={columns}
                  records={recordsData.records}
                  loading={recordsData.loading}
                  error={errorMessage || recordsData.error}
                  getCellValue={getCellValue}
                  openEditAnimalForm={forms.openEditAnimalForm}
                  openEditFeedForm={forms.openEditFeedForm}
                  openEditFeedingForm={forms.openEditFeedingForm}
                  openEditMilkRecordForm={forms.openEditMilkRecordForm}
                  openEditReproductionForm={forms.openEditReproductionForm}
                  openEditWeightRecordForm={forms.openEditWeightRecordForm}
                  openEditRationForm={forms.openEditRationForm}
                  deleteAnimal={actions.deleteAnimal}
                  deleteFeed={actions.deleteFeed}
                  deleteFeeding={actions.deleteFeeding}
                  deleteMilkRecord={actions.deleteMilkRecord}
                  deleteReproduction={actions.deleteReproduction}
                  deleteWeightRecord={actions.deleteWeightRecord}
                  deleteRation={actions.deleteRation}
                />
              </section>
            </>
          )}

        </section>
      </main>
    </div>
  )
}

export default App
