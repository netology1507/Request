const form = document.getElementById('form');
const progress = document.getElementById('progress');
const fileInput = document.getElementById('file');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const file = fileInput.files?.[0];
  if (!file) return;

  // Сбрасываем прогресс перед отправкой
  progress.value = 0.0;
  progress.max = 1.0;

  const formData = new FormData();
  formData.append('file', file);

  try {
    // Используем XMLHttpRequest — только он даёт upload.onprogress
    await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'http://localhost:3333/upload');

      // Прогресс загрузки (событие на объекте upload)
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          progress.value = e.loaded / e.total;
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          reject(new Error(`Сервер вернул ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Сетевая ошибка'));
      xhr.send(formData);
    });

    // После успешной загрузки — прогресс на 100%
    progress.value = 1.0;
  } catch (err) {
    console.error(err);
    progress.value = 0.0;
  }
});