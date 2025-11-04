# CRM Система для Звонков 📞

Современная CRM система для управления звонками с клиентами. Разработана с использованием React + TypeScript на фронтенде и Node.js + PostgreSQL на бэкенде.

## 🎯 Основные возможности

### Для Администратора
- ✅ Управление пользователями (создание, редактирование, удаление)
- ✅ Загрузка баз клиентов из CSV файлов
- ✅ Просмотр загруженных баз в табличном виде
- ✅ Назначение клиентов менеджерам (автоматическое распределение по очереди)
- ✅ Настройка и выбор баз для обзвона
- ✅ Общая статистика по звонкам

### Для Менеджера
- ✅ Страница обзвона с информацией о клиенте
- ✅ Интеграция с MicroSIP (отправка номера для звонка)
- ✅ 8 статусов звонков (не дозвон, автоответчик, питон, срез, другой человек, перезвон, передать, взял код)
- ✅ Блокнот для заметок по каждому клиенту
- ✅ Передача клиентов другому менеджеру
- ✅ Профиль с возможностью загрузки аватара
- ✅ Просмотр клиентов на перезвон и переданных клиентов
- ✅ Личная статистика и история звонков

## 🏗️ Архитектура проекта

```
my crm/
├── backend/                  # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── config/          # Конфигурация (database, etc.)
│   │   ├── controllers/     # Контроллеры (auth, user, client, etc.)
│   │   ├── middleware/      # Middleware (auth, error handling)
│   │   ├── routes/          # API роуты
│   │   ├── types/           # TypeScript типы
│   │   ├── utils/           # Утилиты (logger, etc.)
│   │   ├── db/              # SQL схемы и миграции
│   │   └── server.ts        # Точка входа
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/                # React + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/      # React компоненты
│   │   ├── pages/           # Страницы приложения
│   │   ├── services/        # API сервисы
│   │   ├── store/           # Zustand state management
│   │   ├── types/           # TypeScript типы
│   │   ├── utils/           # Утилиты
│   │   ├── App.tsx          # Главный компонент
│   │   └── main.tsx         # Точка входа
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── index.css                # Базовые стили (импортированные)
└── README.md                # Этот файл
```

## 🚀 Технологический стек

### Backend
- **Node.js** + **Express** - Серверная платформа
- **TypeScript** - Типизация
- **PostgreSQL** - База данных
- **JWT** - Аутентификация
- **Bcrypt** - Хеширование паролей
- **Multer** - Загрузка файлов
- **CSV-Parser** - Парсинг CSV файлов
- **Winston** - Логирование

### Frontend
- **React 18** - UI библиотека
- **TypeScript** - Типизация
- **Vite** - Сборщик
- **React Router** - Маршрутизация
- **Zustand** - State management
- **Axios** - HTTP клиент
- **Tailwind CSS** - Стилизация
- **React Hot Toast** - Уведомления
- **Lucide React** - Иконки

### Database Schema
```sql
- users           # Пользователи системы
- databases       # Загруженные CSV базы
- clients         # Клиенты из CSV
- call_history    # История звонков
- client_notes    # Заметки по клиентам
```

## 📋 Установка и запуск

### Предварительные требования
- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm или yarn

### 1. Клонирование и установка зависимостей

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Отредактируйте .env файл с вашими данными

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. Настройка базы данных

```bash
# Создайте базу данных PostgreSQL
createdb crm_calls_db

# Выполните SQL схему
psql -d crm_calls_db -f backend/src/db/schema.sql
```

### 3. Запуск приложения

```bash
# Backend (в одном терминале)
cd backend
npm run dev
# Сервер запустится на http://localhost:5000

# Frontend (в другом терминале)
cd frontend
npm run dev
# Приложение запустится на http://localhost:3000
```

## 🔐 Учетные данные по умолчанию

**Главный администратор:**
- Username: `admin`
- Password: `admin123`

> ⚠️ **Важно!** Измените пароль администратора после первого входа!

## 📊 CSV Формат

Пример формата CSV файла для загрузки клиентов (на основе `report2_depsearch.csv`):

```csv
ceo_name,company_name,company_inn,postal_code,region,phone,email,address,...
Иванов Иван Иванович,ООО Компания,7701234567,123456,Москва,+79001234567,email@example.com,Адрес,...
```

Система автоматически импортирует все доступные поля из CSV файла.

## 🎨 Дизайн и стилизация

Проект использует базовые стили из файла `index.css` с переменными CSS:
- Современный минималистичный дизайн
- Темная тема по умолчанию
- Технологичный и профессиональный вид
- Адаптивность (Desktop-first, мобильная версия в планах)

## 📱 API Endpoints

### Authentication
```
POST   /api/auth/login       # Вход в систему
POST   /api/auth/register    # Регистрация (только admin)
GET    /api/auth/me          # Текущий пользователь
```

### Users (Admin only)
```
GET    /api/users            # Все пользователи
POST   /api/users            # Создать пользователя
PUT    /api/users/:id        # Обновить пользователя
DELETE /api/users/:id        # Удалить пользователя
```

### Clients
```
GET    /api/clients          # Все клиенты
GET    /api/clients/my       # Мои клиенты
GET    /api/clients/:id      # Клиент по ID
PATCH  /api/clients/:id/status  # Обновить статус
POST   /api/clients/transfer    # Передать клиента
```

### Databases (Admin only)
```
GET    /api/databases        # Все базы
POST   /api/databases/upload # Загрузить CSV
POST   /api/databases/:id/assign  # Назначить менеджерам
DELETE /api/databases/:id    # Удалить базу
```

### Statistics
```
GET    /api/statistics/global      # Общая статистика
GET    /api/statistics/user/:id    # Статистика пользователя
GET    /api/statistics/calls-by-date  # Звонки по датам
```

## 🔧 Скрипты

### Backend
```bash
npm run dev      # Запуск в режиме разработки
npm run build    # Сборка для production
npm start        # Запуск production
```

### Frontend
```bash
npm run dev      # Запуск в режиме разработки
npm run build    # Сборка для production
npm run preview  # Предпросмотр production сборки
```

## 📝 Статусы звонков

1. **Не дозвон** - Клиент не ответил
2. **Автоответчик** - Попал на автоответчик
3. **Питон** - Нецелевой звонок
4. **Срез** - Отказ от разговора
5. **Другой человек** - Ответил не тот человек
6. **Перезвон** - Требуется перезвонить позже
7. **Передать** - Передать другому менеджеру
8. **Взял код** - Успешный звонок

## 🛠️ Разработка

### Структура компонентов Frontend
```
components/
├── Layout.tsx          # Основной лейаут с навигацией
├── Header.tsx          # Шапка приложения
├── Sidebar.tsx         # Боковое меню
└── ui/                 # UI компоненты
    ├── Button.tsx
    ├── Input.tsx
    ├── Modal.tsx
    └── Table.tsx

pages/
├── Login.tsx           # Страница входа
├── AdminUsers.tsx      # Управление пользователями
├── AdminDatabases.tsx  # Управление базами
├── ManagerCall.tsx     # Страница обзвона
├── Profile.tsx         # Профиль пользователя
└── Statistics.tsx      # Статистика
```

## 🤝 Участие в разработке

1. Fork проекта
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Создайте Pull Request

## 📄 Лицензия

Проект создан для внутреннего использования.

## 👨‍💻 Автор

Senior Full-Stack Developer

## 🎯 Планы развития

- [ ] Мобильная версия (адаптивность)
- [ ] WebSocket для real-time обновлений
- [ ] Экспорт статистики в PDF/Excel
- [ ] Интеграция с CRM системами
- [ ] Расширенная аналитика
- [ ] Голосовые заметки
- [ ] Автоматические напоминания о перезвонах

---

**Создано с ❤️ и профессионализмом**
