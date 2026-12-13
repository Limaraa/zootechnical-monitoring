export default function ReproductionForm({
  reproductionForm,
  animals,
  handleReproductionFormChange,
  saveReproduction,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveReproduction}>
      <h2 className="form-title">
        {editingId
          ? 'Редактирование записи о воспроизводстве'
          : 'Новая запись о воспроизводстве'}
      </h2>

      <label htmlFor="reproduction_animal">
        Животное
        <select
          id="reproduction_animal"
          name="animal"
          value={reproductionForm.animal}
          onChange={handleReproductionFormChange}
          required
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

      <label htmlFor="reproduction_event_type">
        Тип события
        <select
          id="reproduction_event_type"
          name="event_type"
          value={reproductionForm.event_type}
          onChange={handleReproductionFormChange}
          required
        >
          <option value="insemination">Осеменение</option>
          <option value="calving">Отёл</option>
        </select>
      </label>

      <label htmlFor="reproduction_event_date">
        Дата события
        <input
          id="reproduction_event_date"
          name="event_date"
          type="date"
          value={reproductionForm.event_date}
          onChange={handleReproductionFormChange}
          required
        />
      </label>

      <label htmlFor="reproduction_result">
        Результат
        <input
          id="reproduction_result"
          name="result"
          value={reproductionForm.result}
          onChange={handleReproductionFormChange}
          placeholder="Укажите результат, если известен"
        />
      </label>

      {formError && (
        <div className="error-message">{formError}</div>
      )}

      <div className="form-actions">
        <button
          className="login-button"
          type="submit"
          disabled={saving || animals.length === 0}
        >
          {saving ? 'Сохранение...' : 'Сохранить'}
        </button>

        <button
          type="button"
          className="logout-button"
          onClick={closeForm}
        >
          Отмена
        </button>
      </div>

      {animals.length === 0 && (
        <p className="page-description">
          Сначала добавьте хотя бы одно животное.
        </p>
      )}
    </form>
  )
}
