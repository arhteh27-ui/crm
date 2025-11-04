# Vercel Deployment Configuration
# Для успешного развёртывания на Vercel

## 📝 Что нужно сделать перед развёртыванием

### 1. Проверка конфигурации

- ✅ `vercel.json` в корне - ГОТОВ
- ✅ `.env.example` обновлены - ГОТОВ
- ✅ `backend/package.json` имеет скрипты build и start - ✓
- ✅ `frontend/package.json` имеет скрипт build - ✓

### 2. Обязательные действия

```bash
# 1. Инициализировать Git
git init
git add .
git commit -m "Initial commit"

# 2. Создать репозиторий на GitHub и отправить код
git remote add origin https://github.com/your-username/crm.git
git push -u origin main

# 3. Установить Vercel CLI
npm install -g vercel

# 4. Авторизоваться в Vercel
vercel login

# 5. Развернуть проект
vercel --prod
```

### 3. Настройка базы данных

**Вариант A: Vercel PostgreSQL (рекомендуется)**
```bash
vercel postgres create
```

**Вариант B: Supabase**
- Создать аккаунт: https://supabase.com
- Создать новый проект
- Скопировать DATABASE_URL из Project Settings

**Вариант C: Railway**
- Создать аккаунт: https://railway.app
- Создать новый проект с PostgreSQL
- Скопировать DATABASE_URL

### 4. Переменные окружения для Vercel

```bash
vercel env add DATABASE_URL "postgresql://..."
vercel env add JWT_SECRET "your-secret-key-here"
vercel env add CORS_ORIGIN "https://your-domain.vercel.app"
```

## 🔍 Проверка перед развёртыванием

```bash
# Локально запустить build
cd backend && npm run build
cd ../frontend && npm run build

# Проверить нет ошибок TypeScript
cd ../backend && npm run build
cd ../frontend && npm run build

# Если всё работает локально, значит будет работать на Vercel
```

## 📊 Структура после развёртывания

```
https://your-project.vercel.app
├── /                    → React Frontend
├── /api/auth/*         → Authentication API
├── /api/users/*        → Users API
├── /api/clients/*      → Clients API
├── /api/calls/*        → Calls API
├── /api/statistics/*   → Statistics API
├── /api/health         → Health check
└── /uploads/*          → File uploads
```

## ✨ Автоматическое развёртывание

1. После первого `vercel --prod`
2. Vercel автоматически следит за вашим GitHub репозиторием
3. При каждом пуше в `main` ветку происходит автоматическое развёртывание
4. Preview deployments для PR автоматически создаются

## 🚨 Важные моменты

### Backend на Vercel
- Работает как **serverless function**
- Автоматически масштабируется
- Имеет таймауты (обычно 60 сек для Hobby, до 900 сек для Pro)
- Не может хранить файлы постоянно в `/tmp` (нужно облачное хранилище для uploads)

### Frontend на Vercel
- Статически размещённый React SPA
- Очень быстро
- Кеширование оптимизировано

### База данных
- Требует сервиса PostgreSQL (не может быть в файле SQLite)
- Рекомендуем PostgreSQL с поддержкой SSL

## 🔐 Безопасность

- Никогда не коммитьте `.env` файл в Git
- Используйте `.env.example` для документирования переменных
- Все секреты хранятся в Vercel Environment Variables
- Включите HTTPS (автоматически на vercel.app домене)

## 📞 Поддержка и помощь

- Документация: https://vercel.com/docs
- Статус сервиса: https://www.vercelstatus.com
- Форум: https://github.com/vercel/vercel/discussions

---

**Готово для развёртывания на Vercel! 🚀**
