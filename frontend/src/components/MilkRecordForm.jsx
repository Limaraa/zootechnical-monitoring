export default function MilkRecordForm({
  milkRecordForm,
  animals,
  handleMilkRecordFormChange,
  saveMilkRecord,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveMilkRecord}>
      <h2 className="form-title">
        {editingId
          ? 'Редактирование записи об удое'
          : 'Новая запись об удое'}
      </h2>

      <label htmlFor="milk_animal">
        Животное
        <select
          id="milk_animal"
          name="animal"
          value={milkRecordForm.animal}
          onChange={handleMilkRecordFormChange}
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

      <label htmlFor="milk_record_date">
        Дата учёта
        <input
          id="milk_record_date"
          name="record_date"
          type="date"
          value={milkRecordForm.record_date}
          onChange={handleMilkRecordFormChange}
          required
        />
      </label>

      <label htmlFor="morning_yield">
        Утренний удой, л
        <input
          id="morning_yield"
          name="morning_yield"
          type="number"
          min="0"
          step="0.01"
          value={milkRecordForm.morning_yield}
          onChange={handleMilkRecordFormChange}
          required
        />
      </label>

      <label htmlFor="evening_yield">
        Вечерний удой, л
        <input
          id="evening_yield"
          name="evening_yield"
          type="number"
          min="0"
          step="0.01"
          value={milkRecordForm.evening_yield}
          onChange={handleMilkRecordFormChange}
          required
        />
      </label>

      <label htmlFor="fat_percentage">
        Жирность молока, %
        <input
          id="fat_percentage"
          name="fat_percentage"
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={milkRecordForm.fat_percentage}
          onChange={handleMilkRecordFormChange}
        />
      </label>

      <label htmlFor="protein_percentage">
        Содержание белка, %
        <input
          id="protein_percentage"
          name="protein_percentage"
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={milkRecordForm.protein_percentage}
          onChange={handleMilkRecordFormChange}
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
          Для создания записи сначала добавьте хотя бы одно животное.
        </p>
      )}
    </form>
  )
}
