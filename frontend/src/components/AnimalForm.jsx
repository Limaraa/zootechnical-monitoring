export default function AnimalForm({
  animalForm,
  handleAnimalFormChange,
  saveAnimal,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveAnimal}>
      <h2 className="form-title">
        {editingId ? 'Редактирование животного' : 'Новое животное'}
      </h2>

      <label htmlFor="ear_tag">
        Инвентарный номер
        <input
          id="ear_tag"
          name="ear_tag"
          value={animalForm.ear_tag}
          onChange={handleAnimalFormChange}
          required
        />
      </label>

      <label htmlFor="name">
        Кличка
        <input
          id="name"
          name="name"
          value={animalForm.name}
          onChange={handleAnimalFormChange}
        />
      </label>

      <label htmlFor="breed">
        Порода
        <input
          id="breed"
          name="breed"
          value={animalForm.breed}
          onChange={handleAnimalFormChange}
          required
        />
      </label>

      <label htmlFor="birth_date">
        Дата рождения
        <input
          id="birth_date"
          name="birth_date"
          type="date"
          value={animalForm.birth_date}
          onChange={handleAnimalFormChange}
          required
        />
      </label>

      <label htmlFor="sex">
        Пол
        <select
          id="sex"
          name="sex"
          value={animalForm.sex}
          onChange={handleAnimalFormChange}
          required
        >
          <option value="female">Самка</option>
          <option value="male">Самец</option>
        </select>
      </label>

      <label htmlFor="status">
        Статус
        <select
          id="status"
          name="status"
          value={animalForm.status}
          onChange={handleAnimalFormChange}
          required
        >
          <option value="active">Активное</option>
          <option value="inactive">Неактивное</option>
        </select>
      </label>

      {formError && (
        <div className="error-message">{formError}</div>
      )}

      <div className="form-actions">
        <button
          className="login-button"
          type="submit"
          disabled={saving}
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
    </form>
  )
}
