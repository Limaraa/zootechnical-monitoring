export default function RationForm({
  rationForm,
  feeds,
  editingId,
  formError,
  saving,
  handleRationFormChange,
  handleRationItemChange,
  addRationItem,
  removeRationItem,
  saveRation,
  closeForm,
}) {
  return (
    <form className="animal-form ration-form" onSubmit={saveRation}>
      <h2 className="form-title">
        {editingId ? 'Редактирование рациона' : 'Новый рацион'}
      </h2>

      <div className="ration-basic-info">
        <label htmlFor="ration_name">
          Название рациона
          <input
            id="ration_name"
            name="name"
            value={rationForm.name}
            onChange={handleRationFormChange}
            placeholder="Например, Основной рацион"
            required
          />
        </label>

        <label htmlFor="ration_description">
          Описание
          <textarea
            id="ration_description"
            name="description"
            value={rationForm.description}
            onChange={handleRationFormChange}
            placeholder="Описание рациона"
            rows="3"
          />
        </label>
      </div>

      <section className="ration-composition">
        <h3>Состав рациона</h3>

        {rationForm.items.map((item, index) => (
          <div className="ration-item-card" key={index}>
            <div className="ration-item-heading">
              <strong>Корм № {index + 1}</strong>

              {rationForm.items.length > 1 && (
                <button
                  type="button"
                  className="ration-remove-button"
                  onClick={() => removeRationItem(index)}
                >
                  Удалить
                </button>
              )}
            </div>

            <div className="ration-item-fields">
              <label>
                Выберите корм
                <select
                  value={item.feed}
                  onChange={(event) =>
                    handleRationItemChange(index, 'feed', event.target.value)
                  }
                  required
                >
                  <option value="">Выберите корм</option>
                  {feeds.map((feed) => (
                    <option key={feed.id} value={feed.id}>
                      {feed.name} ({feed.feed_type})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Количество, кг
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={item.quantity}
                  onChange={(event) =>
                    handleRationItemChange(index, 'quantity', event.target.value)
                  }
                  placeholder="Например, 5"
                  required
                />
              </label>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="ration-add-button"
          onClick={addRationItem}
          disabled={feeds.length === 0}
        >
          + Добавить корм
        </button>

        {feeds.length === 0 && (
          <p className="page-description">
            Сначала добавьте корма в справочник.
          </p>
        )}
      </section>

      {formError && (
        <div className="error-message">{formError}</div>
      )}

      <div className="form-actions">
        <button
          className="login-button"
          type="submit"
          disabled={saving || feeds.length === 0}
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
