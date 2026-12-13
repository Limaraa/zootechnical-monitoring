export default function FeedingForm({
  feedingForm,
  animals,
  feeds,
  handleFeedingFormChange,
  saveFeeding,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveFeeding}>
      <h2 className="form-title">
        {editingId ? 'Редактирование кормления' : 'Новое кормление'}
      </h2>

      <label htmlFor="feeding_animal">
        Животное
        <select
          id="feeding_animal"
          name="animal"
          value={feedingForm.animal}
          onChange={handleFeedingFormChange}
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

      <label htmlFor="feeding_feed">
        Корм
        <select
          id="feeding_feed"
          name="feed"
          value={feedingForm.feed}
          onChange={handleFeedingFormChange}
          required
        >
          <option value="">Выберите корм</option>
          {feeds.map((feed) => (
            <option key={feed.id} value={feed.id}>
              {feed.name} - {feed.feed_type}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="feeding_quantity">
        Количество, кг
        <input
          id="feeding_quantity"
          name="quantity"
          type="number"
          min="0.01"
          step="0.01"
          value={feedingForm.quantity}
          onChange={handleFeedingFormChange}
          placeholder="Например, 5.00"
          required
        />
      </label>

      <label htmlFor="feeding_date">
        Дата кормления
        <input
          id="feeding_date"
          name="feeding_date"
          type="date"
          value={feedingForm.feeding_date}
          onChange={handleFeedingFormChange}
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
