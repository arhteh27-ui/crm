# 🚀 Быстрый старт CRM системы

## ⚡ Краткая инструкция по запуску

### 1️⃣ Установка зависимостей

Откройте **два терминала PowerShell** в VS Code:

**Терминал 1 - Backend:**
```powershell
cd backend
npm install
```

**Терминал 2 - Frontend:**
```powershell
cd frontend
npm install
```

### 2️⃣ Настройка базы данных PostgreSQL

1. Убедитесь, что PostgreSQL установлен и запущен
2. Создайте базу данных:

```powershell
# В PowerShell или psql
createdb crm_calls_db

# Или через psql:
psql -U postgres
CREATE DATABASE crm_calls_db;
\q
```

3. Выполните SQL схему:

```powershell
psql -U postgres -d crm_calls_db -f backend/src/db/schema.sql
```

### 3️⃣ Настройка переменных окружения

**Backend (.env):**
```powershell
cd backend
cp .env.example .env
```

Откройте `backend/.env` и настройте:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=crm_calls_db
DB_USER=postgres
DB_PASSWORD=ваш_пароль

JWT_SECRET=your-secret-key-change-this-in-production
PORT=5000
```

**Frontend (.env):**
```powershell
cd frontend
cp .env.example .env
```

Откройте `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4️⃣ Запуск приложения

**Терминал 1 - Backend:**
```powershell
cd backend
npm run dev
```
✅ Сервер запустится на **http://localhost:5000**

**Терминал 2 - Frontend:**
```powershell
cd frontend
npm run dev
```
✅ Приложение откроется на **http://localhost:3000**

### 5️⃣ Вход в систему

Откройте браузер: **http://localhost:3000**

**Учетные данные администратора:**
- Логин: `admin`
- Пароль: `admin123`

---

## 📋 Структура проекта

```
v1/
├── backend/              # Node.js + Express + PostgreSQL
│   ├── src/
│   │   ├── controllers/  # Бизнес-логика
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth, errors
│   │   ├── db/           # SQL схемы
│   │   └── server.ts     # Точка входа
│   ├── package.json
│   └── .env
│
├── frontend/             # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/        # Страницы приложения
│   │   ├── components/   # React компоненты
│   │   ├── services/     # API клиент
│   │   ├── store/        # State management
│   │   └── App.tsx
│   ├── package.json
│   └── .env
│
└── README.md             # Полная документация
```

---

## 🎯 Основные функции

### Для администратора:
✅ Управление пользователями (создание, редактирование, удаление)  
✅ Загрузка баз клиентов из CSV  
✅ Назначение клиентов менеджерам  
✅ Просмотр глобальной статистики  

### Для менеджера:
✅ Обзвон клиентов с интеграцией MicroSIP  
✅ 8 статусов звонков  
✅ Заметки по клиентам  
✅ Передача клиентов другим менеджерам  
✅ Личная статистика и профиль  

---

## 🔧 Устранение проблем

### База данных не подключается
```powershell
# Проверьте, что PostgreSQL запущен:
Get-Service -Name postgresql*

# Проверьте подключение:
psql -U postgres -d crm_calls_db -c "SELECT 1;"
```

### Frontend не может подключиться к Backend
- Убедитесь, что backend запущен на порту 5000
- Проверьте `frontend/.env` - должен быть `VITE_API_URL=http://localhost:5000/api`
- Очистите кеш браузера (Ctrl+Shift+Del)

### Ошибки TypeScript
Все ошибки TypeScript исчезнут после `npm install` в обеих папках.

---

## 📞 Интеграция с MicroSIP

1. Установите **MicroSIP** (скачать с официального сайта)
2. Настройте SIP аккаунт в MicroSIP
3. В коде файла `frontend/src/pages/ManagerCall.tsx` (строка 105) замените:
   ```typescript
   const sipUri = `sip:${cleanPhone}@sip.domain.com`;
   ```
   на ваш SIP домен, например:
   ```typescript
   const sipUri = `sip:${cleanPhone}@yourdomain.com`;
   ```
4. При клике на "Позвонить" номер автоматически отправится в MicroSIP

---

## 📊 Формат CSV для загрузки клиентов

Пример CSV файла (первая строка - заголовки):

```csv
ceo_name,company_name,company_inn,postal_code,region,phone,email,address
Иванов И.И.,ООО Компания,7701234567,123456,Москва,+79001234567,test@mail.ru,ул. Ленина 1
Петров П.П.,ИП Петров,7702345678,654321,Санкт-Петербург,+79009876543,info@company.ru,пр. Невский 10
```

**Поддерживаемые поля:** все поля из вашего файла `report2_depsearch.csv` (~60 полей)

---

## ✨ Готово!

Теперь CRM система полностью настроена и готова к работе!

**Следующие шаги:**
1. Войдите как `admin` / `admin123`
2. Создайте менеджеров в разделе "Пользователи"
3. Загрузите базу клиентов в разделе "Базы данных"
4. Назначьте клиентов менеджерам
5. Войдите как менеджер и начните обзвон!

---

💡 **Полная документация:** см. `README.md`  
🐛 **Возникли проблемы?** Проверьте логи в терминалах backend и frontend
