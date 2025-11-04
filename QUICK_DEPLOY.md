## 🎯 БЫСТРЫЙ СТАРТ: Развёртывание на Vercel

### Ваш токен Vercel
```
4cmYRt4FHDpQkhnIjusUVp0O
```

---

## 🚀 Развёртывание в 5 минут (Windows)

### 1️⃣ Откройте PowerShell и перейдите в папку проекта

```powershell
cd c:\Users\user\Desktop\crm\v2
```

### 2️⃣ Установите Vercel CLI (если ещё не установлен)

```powershell
npm install -g vercel
```

### 3️⃣ Используйте скрипт развёртывания

```powershell
# Дайте права на выполнение (если нужно)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Запустите скрипт
.\deploy-to-vercel.ps1
```

Или вручную:

```powershell
vercel --prod --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

---

## 📋 Что происходит автоматически

✅ Проверка сборки Backend (TypeScript → JavaScript)  
✅ Проверка сборки Frontend (React → HTML/JS)  
✅ Инициализация Git (если требуется)  
✅ Отправка кода на GitHub (если требуется)  
✅ Развёртывание на Vercel  

---

## ⚙️ Перед первым развёртыванием

### Шаг 1: GitHub репозиторий (требуется для Vercel)

```powershell
# Если Git ещё не инициализирован
git init
git add .
git commit -m "Initial commit - CRM for Vercel"

# Создайте репозиторий на GitHub и отправьте код
git remote add origin https://github.com/YOUR_USERNAME/crm.git
git branch -M main
git push -u origin main
```

### Шаг 2: База данных PostgreSQL

Vercel рекомендует использовать PostgreSQL:

**Вариант 1: Vercel PostgreSQL (встроенный)**
```powershell
vercel postgres create
# Получите DATABASE_URL
```

**Вариант 2: Supabase (бесплатно)**
- Перейти на https://supabase.com
- Создать новый проект
- Скопировать DATABASE_URL

**Вариант 3: Railway**
- Перейти на https://railway.app
- Создать проект с PostgreSQL
- Скопировать DATABASE_URL

### Шаг 3: Установить переменные окружения

После создания БД, установите переменные в Vercel:

```powershell
# Вариант 1: Через Vercel CLI
vercel env add DATABASE_URL "postgresql://user:pass@host:port/db"
vercel env add JWT_SECRET "your-secret-key-at-least-32-chars"
vercel env add CORS_ORIGIN "https://your-project.vercel.app"

# Вариант 2: Через Dashboard
# Перейти на https://vercel.com/dashboard
# Выбрать проект → Settings → Environment Variables
# Добавить переменные
```

---

## 🎯 Первое развёртывание

```powershell
cd c:\Users\user\Desktop\crm\v2
vercel --prod --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

**Ответьте на вопросы:**
```
? Set up and deploy "./v2"? → y
? Which scope? → выберите ваш аккаунт
? Link to existing project? → n (первый раз)
? What's your project's name? → crm-system
? In which directory? → ./
? Auto-detect settings? → y
```

---

## ✅ Проверка после развёртывания

### Получить URL вашего приложения

```powershell
vercel --token="4cmYRt4FHDpQkhnIjusUVp0O" projects list
```

### Проверить здоровье API

```bash
curl https://your-project.vercel.app/api/health
```

Ожидается ответ:
```json
{"status":"ok","timestamp":"2024-11-04T..."}
```

### Открыть приложение в браузере

```
https://your-project.vercel.app
```

### Просмотреть логи

```powershell
vercel logs --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

---

## 🔄 Последующие развёртывания (автоматические!)

После первого развёртывания:

1. Просто коммитьте изменения в Git
2. Отправляйте в GitHub (`git push`)
3. **Vercel автоматически развернёт изменения!**

```powershell
git add .
git commit -m "Add new feature"
git push origin main
# Vercel сам всё развернёт
```

---

## 🐛 Если что-то не работает

### Ошибка: "Cannot find module"
```powershell
# Локально пересобрать
cd backend && npm install && npm run build
cd ../frontend && npm install && npm run build
```

### Ошибка: "Cannot connect to database"
```powershell
# Проверить переменные окружения
vercel env ls

# Убедиться что DATABASE_URL установлена
# Проверить что БД доступна по сети
```

### Ошибка: "Build failed"
```powershell
# Посмотреть логи
vercel logs --token="4cmYRt4FHDpQkhnIjusUVp0O"

# Проверить локально
npm run build
```

---

## 📚 Файлы конфигурации (уже созданы)

- ✅ `vercel.json` - основная конфигурация Vercel
- ✅ `backend/.env.example` - переменные backend
- ✅ `frontend/.env.example` - переменные frontend
- ✅ `VERCEL_DEPLOYMENT.md` - подробное руководство
- ✅ `VERCEL_CHECKLIST.md` - чек-лист перед развёртыванием
- ✅ `deploy-to-vercel.ps1` - скрипт автоматизации (Windows)
- ✅ `deploy-to-vercel.sh` - скрипт автоматизации (Unix/Mac)

---

## 📞 Полезные ссылки

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Vercel Docs**: https://vercel.com/docs
- **PostgreSQL провайдеры**:
  - Vercel Postgres: https://vercel.com/postgres
  - Supabase: https://supabase.com
  - Railway: https://railway.app
  - Neon: https://neon.tech

---

## 💡 Итоговый чек-лист

- [ ] GitHub репозиторий создан и код отправлен
- [ ] PostgreSQL база создана
- [ ] Переменные окружения установлены в Vercel
- [ ] `npm run build` работает локально
- [ ] Vercel CLI установлен
- [ ] Vercel токен сохранён в безопасном месте
- [ ] Первое развёртывание выполнено
- [ ] Приложение доступно по URL
- [ ] API работает (`/api/health`)

---

**Готово к развёртыванию! 🚀**

Если возникнут вопросы, смотрите полное руководство в `VERCEL_DEPLOYMENT.md`
