/**
 * Инструкция по установке:
 * 1. Перейдите на https://docs.google.com/spreadsheets/ и создайте новую таблицу.
 * 2. В меню выберите: Расширения -> Apps Script.
 * 3. Удалите весь код, который там есть, и вставьте этот код.
 * 4. Нажмите кнопку "Сохранить" (значок дискеты).
 * 5. Нажмите кнопку "Начать развертывание" (Deploy) -> "Новое развертывание" (New deployment).
 * 6. Выберите тип "Веб-приложение" (Web app).
 * 7. В поле "Доступ" (Who has access) обязательно выберите "Все" (Anyone).
 * 8. Нажмите "Развернуть" (Deploy). Google попросит дать разрешения - согласитесь.
 * 9. Скопируйте "URL веб-приложения" (Web app URL).
 * 10. Откройте файл script.js в папке с сайтом и вставьте этот URL в переменную GOOGLE_APP_SCRIPT_URL (на самой первой строке).
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Проверяем, есть ли заголовки в таблице (если таблица пустая)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Фамилия", "Имя", "Баллы", "Оценка", "Дата"]);
    // Сделаем заголовки жирными
    sheet.getRange("A1:E1").setFontWeight("bold");
    sheet.setFrozenRows(1); // Закрепим первую строку
  }
  
  try {
    // Получаем данные из POST запроса
    var lastName = e.parameter.lastName || "Неизвестно";
    var firstName = e.parameter.firstName || "Неизвестно";
    var score = e.parameter.score || "0";
    var grade = e.parameter.grade || "2";
    var timestamp = e.parameter.timestamp || new Date().toLocaleString("ru-RU");
    
    // Добавляем строку с результатами
    sheet.appendRow([lastName, firstName, score, grade, timestamp]);
    
    // Возвращаем успешный ответ
    return ContentService.createTextOutput(JSON.stringify({"result": "success"}))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // В случае ошибки
    return ContentService.createTextOutput(JSON.stringify({"result": "error", "error": error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// GET запрос (на всякий случай, если кто-то перейдет по ссылке напрямую)
function doGet(e) {
  return ContentService.createTextOutput("Скрипт работает! Отправьте POST запрос с данными теста.");
}
