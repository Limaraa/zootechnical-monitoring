export const DEFAULT_DATE = '2026-01-01'

export const sections = [
  { id: 'animals', title: 'Животные', icon: '🐄' },
  { id: 'feeds', title: 'Корма', icon: '🌾' },
  { id: 'rations', title: 'Рационы', icon: '🥣' },
  { id: 'feedings', title: 'Кормление', icon: '🍽️' },
  { id: 'milk-records', title: 'Удои молока', icon: '🥛' },
  { id: 'reproduction', title: 'Воспроизводство', icon: '🐮' },
  { id: 'weight-records', title: 'Взвешивание', icon: '⚖️' },
]

export const columns = {
  animals: [
    ['ear_tag', 'Инвентарный номер'],
    ['name', 'Кличка'],
    ['breed', 'Порода'],
    ['birth_date', 'Дата рождения'],
    ['sex', 'Пол'],
    ['status', 'Статус'],
  ],

  feeds: [
    ['id', 'ID'],
    ['name', 'Название'],
    ['feed_type', 'Тип корма'],
  ],

  rations: [
    ['id', 'ID'],
    ['name', 'Название рациона'],
    ['description', 'Описание'],
    ['items', 'Состав рациона'],
  ],

  feedings: [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['feed', 'Корм'],
    ['quantity', 'Количество, кг'],
    ['feeding_date', 'Дата кормления'],
  ],

  'milk-records': [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['record_date', 'Дата'],
    ['morning_yield', 'Утренний удой, л'],
    ['evening_yield', 'Вечерний удой, л'],
    ['daily_yield', 'Удой за день, л'],
  ],

  reproduction: [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['event_type', 'Событие'],
    ['event_date', 'Дата'],
    ['result', 'Результат'],
  ],

  'weight-records': [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['weight_date', 'Дата'],
    ['weight', 'Вес, кг'],
  ],
}

export const emptyAnimal = {
  ear_tag: '',
  name: '',
  breed: '',
  birth_date: '',
  sex: 'female',
  status: 'active',
}

export const emptyFeed = {
  name: '',
  feed_type: '',
}

export const emptyFeeding = {
  animal: '',
  feed: '',
  quantity: '',
  feeding_date: DEFAULT_DATE,
}

export const emptyMilkRecord = {
  animal: '',
  record_date: DEFAULT_DATE,
  morning_yield: '',
  evening_yield: '',
  fat_percentage: '',
  protein_percentage: '',
}

export const emptyReproduction = {
  animal: '',
  event_type: 'insemination',
  event_date: DEFAULT_DATE,
  result: '',
}

export const emptyWeightRecord = {
  animal: '',
  weight_date: DEFAULT_DATE,
  weight: '',
}
