// task.js — опрос с выбором ответа, данные через асинхронный GET-запрос

const API_URL = 'http://localhost:3333/poll';

const titleEl = document.getElementById('poll__title');
const answersEl = document.getElementById('poll__answers');

// Состояние: выбранный ответ и данные опроса
let pollData = null;
let selectedAnswer = null;

// Получить данные опроса асинхронно
async function fetchPoll() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }
  return response.json();
}

// Отрисовать варианты ответов из полученных данных
function renderAnswers(answers) {
  answersEl.innerHTML = '';
  answers.forEach((answer, index) => {
    const button = document.createElement('button');
    button.className = 'poll__answer';
    button.textContent = answer;
    button.dataset.index = index;
    button.addEventListener('click', () => onAnswerSelect(index, button));
    answersEl.appendChild(button);
  });
}

// Обработка выбора ответа
function onAnswerSelect(index, buttonEl) {
  selectedAnswer = index;

  // Снять выделение с остальных кнопок
  const buttons = answersEl.querySelectorAll('.poll__answer');
  buttons.forEach((btn) => btn.classList.remove('poll__answer_selected'));

  // Пометить выбранную
  buttonEl.classList.add('poll__answer_selected');

  // Показать кнопку «Голосовать», если её нет — создать
  let submitBtn = document.getElementById('poll__submit');
  if (!submitBtn) {
    submitBtn = document.createElement('button');
    submitBtn.id = 'poll__submit';
    submitBtn.className = 'poll__submit';
    submitBtn.textContent = 'Голосовать';
    submitBtn.addEventListener('click', showResults);
    answersEl.after(submitBtn);
  }
}

// Показать результаты: заменить ответы на итоги
function showResults() {
  if (selectedAnswer === null || !pollData) return;

  // Убираем кнопку «Голосовать»
  const submitBtn = document.getElementById('poll__submit');
  if (submitBtn) submitBtn.remove();

  // Переключаем контейнер в режим результатов
  answersEl.classList.remove('poll__answers_active');
  answersEl.classList.add('poll__answers_results');

  // Для простоты — один голос за выбранный вариант, остальные 0
  const results = pollData.data.answers.map((_, i) =>
    i === selectedAnswer ? 1 : 0
  );
  const total = results.reduce((sum, v) => sum + v, 0);

  answersEl.innerHTML = '';
  pollData.data.answers.forEach((answer, i) => {
    const percent = total > 0 ? Math.round((results[i] / total) * 100) : 0;

    const row = document.createElement('div');
    row.className = 'poll__result-row';

    const label = document.createElement('span');
    label.className = 'poll__result-label';
    label.textContent = answer;

    const bar = document.createElement('div');
    bar.className = 'poll__result-bar';
    bar.style.width = `${percent}%`;

    const pct = document.createElement('span');
    pct.className = 'poll__result-percent';
    pct.textContent = `${percent}%`;

    row.appendChild(label);
    row.appendChild(bar);
    row.appendChild(pct);
    answersEl.appendChild(row);
  });
}

// Инициализация
(async function init() {
  try {
    pollData = await fetchPoll();
    titleEl.textContent = pollData.data.title;
    renderAnswers(pollData.data.answers);
  } catch (err) {
    titleEl.textContent = 'Не удалось загрузить опрос';
    answersEl.textContent = err.message;
  }
})();