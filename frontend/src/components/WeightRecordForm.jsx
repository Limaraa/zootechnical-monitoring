export default function WeightRecordForm({
  weightRecordForm,
  animals,
  handleWeightRecordFormChange,
  saveWeightRecord,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveWeightRecord}>
      <h2 className="form-title">
        {editingId
          ? 'Редактирование записи о взвешивании'
          : 'Новая запись о взвешивании'}
      </h2>

      <label htmlFor="weight_animal">
        Животное
        <select
          id="weight_animal"
          name="animal"
          value={weightRecordForm.animal}
          onChange={handleWeightRecordFormChange}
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

      <label htmlFor="weight_date">
        Дата взвешивания
        <input
          id="weight_date"
          name="weight_date"
          type="date"
          value={weightRecordForm.weight_date}
          onChange={handleWeightRecordFormChange}
          required
        />
      </label>

      <label htmlFor="weight">
        Вес, кг
        <input
          id="weight"
          name="weight"
          type="number"
          min="0.01"
          step="0.01"
          value={weightRecordForm.weight}
          onChange={handleWeightRecordFormChange}
          placeholder="Например, 450.00"
          required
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
