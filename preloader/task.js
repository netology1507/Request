// task.js — загрузка курса валют с анимацией загрузки

const loader = document.getElementById('loader');
const itemsContainer = document.getElementById('items');

// Убираем заглушку из разметки, чтобы не мешала
itemsContainer.innerHTML = '';

// Лоадер уже видим (класс loader_active в HTML), но на всякий случай включим
loader.classList.add('loader_active');

fetch('http://localhost:3333/slow-get-courses')
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Сервер ответил со статусом ${response.status}`);
    }
    return response.json();
  })
  .then((data) => {
    const valutes = data.response?.Valute ?? {};

    itemsContainer.innerHTML = '';

    for (const charCode of Object.keys(valutes)) {
      const v = valutes[charCode];

      const item = document.createElement('div');
      item.className = 'item';

      const code = document.createElement('div');
      code.className = 'item__code';
      code.textContent = v.CharCode ?? charCode;

      const value = document.createElement('div');
      value.className = 'item__value';
      value.textContent = v.Value;

      const currency = document.createElement('div');
      currency.className = 'item__currency';
      currency.textContent = 'руб.';

      item.append(code, value, currency);
      itemsContainer.append(item);
    }
  })
  .catch((error) => {
    console.error(error);
    itemsContainer.textContent = 'Не удалось загрузить курс валют.';
  })
  .finally(() => {
    // Скрываем анимацию загрузки в любом случае — успех или ошибка
    loader.classList.remove('loader_active');
  });