export default function FeedForm({
  feedForm,
  handleFeedFormChange,
  saveFeed,
  editingId,
  formError,
  saving,
  closeForm,
}) {
  return (
    <form className="animal-form" onSubmit={saveFeed}>
      <h2 className="form-title">
        {editingId ? 'Редактирование корма' : 'Новый корм'}
      </h2>

      <label htmlFor="feed_name">
        Название корма
        <input
          id="feed_name"
          name="name"
          value={feedForm.name}
          onChange={handleFeedFormChange}
          required
        />
      </label>

      <label htmlFor="feed_type">
        Тип корма
        <input
          id="feed_type"
          name="feed_type"
          value={feedForm.feed_type}
          onChange={handleFeedFormChange}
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
