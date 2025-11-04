# 🚀 Руководство по развёртыванию на Vercel

## Предварительные требования

- Аккаунт на [Vercel.com](https://vercel.com)
- Установленный Git
- Установленный Node.js >= 18.x
- Токен доступа Vercel (у вас уже есть: `4cmYRt4FHDpQkhnIjusUVp0O`)

## 📋 Шаг 1: Подготовка репозитория

### 1.1. Инициализация Git (если ещё не сделано)
```bash
cd c:\Users\user\Desktop\crm\v2
git init
git add .
git commit -m "Initial commit - CRM for testing"
```

### 1.2. Отправка на GitHub (обязательно для Vercel)
```bash
# Создайте репозиторий на GitHub
# Например: https://github.com/yourusername/crm

git remote add origin https://github.com/yourusername/crm.git
git branch -M main
git push -u origin main
```

## 🔐 Шаг 2: Установка Vercel CLI и авторизация

### 2.1. Установка Vercel CLI
```bashy
npm install -g vercel
```

### 2.2. Авторизация в Vercel
```bash
vercel login
# Будет предложено несколько способов авторизации
# Выберите предпочитаемый способ (email, GitHub, GitLab, Bitbucket)
```

Или используйте ваш токен напрямую:
```bash
vercel --token=4cmYRt4FHDpQkhnIjusUVp0O
```

## 🗄️ Шаг 3: Подготовка базы данных

### 3.1. Выбор PostgreSQL хостинга

Рекомендуемые варианты:
- **Vercel PostgreSQL** (интегрирован с Vercel) - **РЕКОМЕНДУЕТСЯ**
- **Supabase** (https://supabase.com) - бесплатный уровень
- **Railway** (https://railway.app) - простой в использовании
- **ElephantSQL** (https://www.elephantsql.com) - миграция требуется

### 3.2. Установка базы через Vercel

```bash
vercel postgres create
# Vercel создаст PostgreSQL базу и выдаст DATABASE_URL
```

**Или** вручную через Dashboard:
1. Перейти на https://vercel.com/dashboard
2. Выбрать проект
3. Storage → Create Database → Postgres

### 3.3. Инициализация схемы БД

После создания БД, получите `DATABASE_URL` и выполните:

```bash
# Локально с вашей DATABASE_URL
set DATABASE_URL=postgresql://user:password@host:port/database
node backend/reset-db.js
# или
node backend/setup-db.js
```

## 🔑 Шаг 4: Установка переменных окружения

### 4.1. Через Vercel CLI

```bash
vercel env add DATABASE_URL "postgresql://user:password@host:port/database"
vercel env add JWT_SECRET "your-super-secret-key-min-32-chars"
vercel env add CORS_ORIGIN "https://your-project.vercel.app"
vercel env add BCRYPT_ROUNDS "10"
```

### 4.2. Через Vercel Dashboard

1. Перейти: https://vercel.com/dashboard
2. Выбрать ваш проект
3. Settings → Environment Variables
4. Добавить:

| Название | Значение | Описание |
|----------|----------|---------|
| `DATABASE_URL` | `postgresql://...` | Строка подключения PostgreSQL |
| `JWT_SECRET` | `ваш-секретный-ключ` | Минимум 32 символа |
| `CORS_ORIGIN` | `https://your-project.vercel.app` | URL вашего приложения |
| `BCRYPT_ROUNDS` | `10` | Количество раундов хеширования |
| `NODE_ENV` | `production` | Окружение |

## 📦 Шаг 5: Развёртывание

### 5.1. Первое развёртывание

```bash
# Из папки проекта
cd c:\Users\user\Desktop\crm\v2

# Развёртывание
vercel --token=4cmYRt4FHDpQkhnIjusUVp0O --prod

# Или через интерактивный режим
vercel
```

### 5.2. Выбор параметров развёртывания

```
? Set up and deploy "~/v2"? (Y/n) y
? Which scope should contain your project? (your-username)
? Link to existing project? (y/N) n (для первого раза)
? What's your project's name? crm-system
? In which directory is your code? ./
? Want to modify these settings? (y/N) n
```

### 5.3. Последующие развёртывания

Просто закоммитьте изменения и отправьте в GitHub:

```bash
git add .
git commit -m "Add new feature"
git push origin main
```

Vercel автоматически развернёт изменения!

## ✅ Шаг 6: Проверка развёртывания

### 6.1. Проверить статус

```bash
vercel status
# или через Dashboard: https://vercel.com/dashboard
```

### 6.2. Проверить логи

```bash
vercel logs --token=4cmYRt4FHDpQkhnIjusUVp0O
```

### 6.3. Проверить работу API

```bash
curl https://your-project.vercel.app/api/health
# Ожидается ответ: {"status":"ok","timestamp":"2024-11-04T..."}
```

### 6.4. Проверить фронтенд

Откройте в браузере: `https://your-project.vercel.app`

## 🐛 Поиск и решение проблем

### Проблема: "Build failed"

Проверьте:
1. `package.json` скрипты (особенно `build`)
2. TypeScript ошибки: `npm run build` локально
3. Логи Vercel: `vercel logs`

### Проблема: "Cannot connect to database"

Проверьте:
1. DATABASE_URL правильно установлена
2. Белый список IP адресов в PostgreSQL (для многих сервисов требуется 0.0.0.0/0)
3. Миграции выполнены: `node backend/setup-db.js`

### Проблема: Frontend не видит Backend

Проверьте:
1. CORS_ORIGIN установлена правильно
2. `VITE_API_URL` в frontend `.env` указывает на правильный URL
3. Backend работает: `curl https://your-project.vercel.app/api/health`

### Проблема: Порт 5000 занят

Vercel использует динамический порт. Убедитесь, что `server.ts` использует:
```typescript
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => { ... });
```

## 📊 Структура развёртывания

```
your-project.vercel.app/
├── /              → Frontend (React)
├── /api/*         → Backend (Express API)
├── /uploads/*     → Статические файлы
└── /api/health    → Проверка здоровья
```

## 🔄 Автоматическое развёртывание

После настройки Vercel автоматически:
- Слушает пуши в `main` ветку на GitHub
- Запускает `npm run build` для backend и frontend
- Развёртывает изменения
- Хранит логи в Dashboard

## 📚 Полезные команды

```bash
# Просмотр деплойментов
vercel deployments

# Список проектов
vercel projects list

# Информация о проекте
vercel project inspect

# Отмена развёртывания (откат)
vercel rollback

# Проверка локальной конфигурации
vercel env ls
```

## 💡 Советы для успешного развёртывания

1. **Тестируйте локально** перед пушем
2. **Используйте переменные окружения** вместо хардкода
3. **Настройте логирование** для отладки на продакшене
4. **Регулярно проверяйте логи** Vercel
5. **Используйте preview deployments** для тестирования перед `--prod`

## 🎯 Дополнительно

### Просмотр Preview (перед продакшеном)

```bash
# Автоматически создаёт preview URL при каждом пуше в PR
# Посмотрите URL в PR комментарии от Vercel бота
```

### Отправка на тестирование

```bash
# URL для тестирования будет похож на:
# https://crm-system-pr-123.vercel.app (для PR)
# https://crm-system-staging.vercel.app (для staging)
```

---

**Готово!** 🎉 Ваше приложение работает на Vercel!

Если возникнут проблемы, проверьте:
- Логи: `vercel logs`
- Dashboard: https://vercel.com/dashboard
- Документация Vercel: https://vercel.com/docs
