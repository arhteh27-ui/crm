# 📊 API документация для статистики менеджеров

## Обзор

Добавлены новые эндпоинты для получения персональной статистики менеджеров. Менеджеры видят только свою собственную статистику и историю звонков.

## 🔒 Права доступа

- **Администратор**: Доступ ко всей статистике (существующие эндпоинты)
- **Менеджер**: Доступ только к своей персональной статистике (новые эндпоинты)

---

## 📈 Новые эндпоинты для менеджеров

### 1. Получить личную статистику менеджера

**GET** `/api/statistics/manager/personal`

**Описание**: Возвращает общие цифры для верхних блоков на странице статистики менеджера

**Параметры запроса**:
- `date_from` (опционально) - Дата начала периода (YYYY-MM-DD)
- `date_to` (опционально) - Дата окончания периода (YYYY-MM-DD)

**Пример запроса**:
```
GET /api/statistics/manager/personal?date_from=2025-11-01&date_to=2025-11-03
Authorization: Bearer <token>
```

**Ответ**:
```json
{
  "success": true,
  "data": {
    "total_calls": 45,
    "calls_per_success": 8.5,
    "successful_calls": 12,
    "cut_calls": 8,
    "efficiency_percent": 26.67
  }
}
```

**Поля ответа**:
- `total_calls` - Всего звонков
- `calls_per_success` - Звонков на 1 "взял код"
- `successful_calls` - Взял код (всего)
- `cut_calls` - Срез (всего)
- `efficiency_percent` - Эффективность в процентах

---

### 2. Получить историю звонков менеджера

**GET** `/api/statistics/manager/call-history`

**Описание**: Возвращает таблицу истории звонков для замены таблиц "Топ 10" на странице статистики менеджера

**Параметры запроса**:
- `date_from` (опционально) - Дата начала периода (YYYY-MM-DD)
- `date_to` (опционально) - Дата окончания периода (YYYY-MM-DD)
- `limit` (опционально) - Количество записей на страницу (по умолчанию: 50)
- `offset` (опционально) - Смещение для пагинации (по умолчанию: 0)

**Пример запроса**:
```
GET /api/statistics/manager/call-history?date_from=2025-11-01&limit=20&offset=0
Authorization: Bearer <token>
```

**Ответ**:
```json
{
  "success": true,
  "data": {
    "call_history": [
      {
        "full_name": "Иванов Иван Иванович",
        "phone": "+7 (999) 123-45-67",
        "call_status": "взял код",
        "call_date": "2025-11-03T14:30:00.000Z",
        "call_time": "2025-11-03T14:30:00.000Z",
        "address": "г. Москва, ул. Ленина 10",
        "birth_year": 1985,
        "notes": "Заинтересован в услуге",
        "region": "Московская область"
      }
    ],
    "pagination": {
      "total": 145,
      "limit": 20,
      "offset": 0,
      "has_more": true
    },
    "statistics": {
      "total_calls": 145,
      "successful_calls": 38,
      "no_answer_calls": 52,
      "cut_calls": 25,
      "efficiency_percent": 26.21
    }
  }
}
```

**Поля записей истории**:
- `full_name` - ФИО клиента
- `phone` - Телефон (первый номер)
- `call_status` - Статус звонка
- `call_date` - Дата и время звонка
- `call_time` - Время звонка (дублирует call_date)
- `address` - Адрес (первый адрес)
- `birth_year` - Год рождения
- `notes` - Заметки к звонку
- `region` - Регион

---

## 🛡️ Безопасность

1. **Аутентификация**: Все эндпоинты требуют JWT токен в заголовке Authorization
2. **Авторизация**: Проверяется роль пользователя (только 'manager')
3. **Изоляция данных**: Менеджер видит только свои звонки и клиентов

---

## 🎯 Интеграция с фронтендом

### Использование в странице статистики

```javascript
// Проверка роли пользователя
const userRole = getCurrentUserRole();

if (userRole === 'manager') {
  // Для менеджеров - показываем только личную статистику
  loadManagerStats();
  loadManagerCallHistory();
  
  // Скрываем таблицы "Топ 10"
  hideTopTables();
  
} else if (userRole === 'admin') {
  // Для админов - показываем полную статистику
  loadGlobalStats();
  loadTopTables();
}

async function loadManagerStats() {
  const response = await fetch('/api/statistics/manager/personal', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  
  // Обновляем верхние блоки
  updateStatsBlocks(data.data);
}

async function loadManagerCallHistory() {
  const response = await fetch('/api/statistics/manager/call-history', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  
  // Заменяем таблицы "Топ 10" на таблицу истории звонков
  renderCallHistoryTable(data.data.call_history);
  setupPagination(data.data.pagination);
}
```

### Структура таблицы истории звонков

Таблица должна содержать колонки:
1. **ФИО** - `full_name`
2. **Телефон** - `phone`
3. **Статус** - `call_status`
4. **Время и дата звонка** - `call_date` (форматировать)
5. **Адрес** - `address`
6. **Год рождения** - `birth_year`

**Стили**: Использовать тот же дизайн что и для таблицы "Статистика по операторам"

---

## 🔄 Фильтрация по периодам

Поддерживаются следующие периоды:
- **Сегодня**: `date_from` и `date_to` = текущая дата
- **Неделя**: `date_from` = начало текущей недели (понедельник), `date_to` = конец недели
- **Период**: пользовательский диапазон дат

---

## ⚠️ Ошибки

### 403 Forbidden
```json
{
  "success": false,
  "message": "Доступ только для менеджеров"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Ошибка получения истории звонков"
}
```

---

## 📝 Примечания

1. **Производительность**: Запросы оптимизированы с использованием индексов по `user_id` и `call_date`
2. **Пагинация**: Рекомендуется использовать `limit=50` для оптимальной производительности
3. **Кэширование**: Можно добавить кэширование на уровне приложения для часто запрашиваемых данных
4. **Мониторинг**: Все запросы логируются для отладки и мониторинга