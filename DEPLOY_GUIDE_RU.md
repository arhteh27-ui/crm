# 🚀 ИНСТРУКЦИЯ ПО РАЗВЁРТЫВАНИЮ НА VERCEL

## Ваши данные доступа:
```
Токен Vercel: 4cmYRt4FHDpQkhnIjusUVp0O
```

---

## ⚡ БЫСТРЫЙ СТАРТ (5 минут)

### 1. Откройте PowerShell и перейдите в папку:
```powershell
cd c:\Users\user\Desktop\crm\v2
```

### 2. Установите Vercel CLI (первый раз):
```powershell
npm install -g vercel
```

### 3. Развёртывание (Windows):
```powershell
# Способ 1: Автоматический скрипт
.\deploy-to-vercel.ps1

# Способ 2: Вручную
vercel --prod --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

---

## 📋 ПОЛНЫЕ ИНСТРУКЦИИ

### ЭТАП 1️⃣: GitHub репозиторий (обязательно!)

Vercel требует кода на GitHub. Выполните:

```powershell
# Инициализация Git
git init
git add .
git commit -m "Initial commit - CRM for Vercel deployment"

# Создайте репозиторий на GitHub (https://github.com/new)
# Затем:

git remote add origin https://github.com/YOUR_USERNAME/crm.git
git branch -M main
git push -u origin main
```

**Вместо YOUR_USERNAME используйте ваше имя на GitHub**

---

### ЭТАП 2️⃣: PostgreSQL база данных

Выберите один из вариантов:

#### Вариант A: Vercel PostgreSQL (рекомендуется)
```powershell
vercel postgres create
# Скопируйте DATABASE_URL из ответа
```

#### Вариант B: Supabase (бесплатно)
1. Перейти на https://supabase.com
2. Нажать "Create a new project"
3. Выбрать регион
4. Скопировать CONNECTION STRING

#### Вариант C: Railway
1. Перейти на https://railway.app
2. Нажать "New Project" → "Provision PostgreSQL"
3. Скопировать DATABASE_URL

**После получения DATABASE_URL переходите к этапу 3**

---

### ЭТАП 3️⃣: Развёртывание на Vercel

```powershell
# Запустите развёртывание
vercel --prod --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

**Ответьте на вопросы:**
```
? Set up and deploy "/v2"? → y
? Which scope should contain your project? → (выберите ваш аккаунт)
? Link to existing project? → n (первый раз)
? What's your project's name? → crm-system
? In which directory is your code? → ./ (оставить как есть)
? Want to override these settings? → n
```

**После этого Vercel начнёт сборку - подождите...**

---

### ЭТАП 4️⃣: Установка переменных окружения

После завершения развёртывания, установите переменные:

```powershell
# Установить DATABASE_URL
vercel env add DATABASE_URL "postgresql://..."
# Вставьте полученную строку подключения

# Установить JWT_SECRET
vercel env add JWT_SECRET "crm-secret-key-2024"

# Установить CORS_ORIGIN
vercel env add CORS_ORIGIN "https://crm-system.vercel.app"
# Замените на ваш реальный URL (выведет Vercel)
```

---

### ЭТАП 5️⃣: Редеплой с переменными

```powershell
# Redeploy с новыми переменными
vercel --prod --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

**Это займёт 1-2 минуты**

---

## ✅ ПРОВЕРКА РАБОТЫ

### 1. Получить URL приложения:
```powershell
vercel projects list --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

### 2. Проверить API (заменить URL):
```bash
# В любом браузере откройте:
https://crm-system.vercel.app/api/health

# Должен вывести:
# {"status":"ok","timestamp":"2024-11-04T..."}
```

### 3. Открыть приложение:
```
https://crm-system.vercel.app
```

### 4. Просмотреть логи (если ошибка):
```powershell
vercel logs --token="4cmYRt4FHDpQkhnIjusUVp0O"
```

---

## 🔄 ПОСЛЕДУЮЩИЕ РАЗВЁРТЫВАНИЯ (АВТОМАТИЧЕСКИЕ!)

После первого развёртывания просто коммитьте изменения:

```powershell
# Внесите изменения в код
# Затем:

git add .
git commit -m "Описание изменений"
git push origin main

# ГОТОВО! Vercel автоматически развернёт изменения за 2-3 минуты
```

**Вам не нужно запускать команды Vercel каждый раз!**

---

## 🐛 РЕШЕНИЕ ПРОБЛЕМ

### ❌ "Build failed"
```powershell
# Посмотрите логи
vercel logs --token="4cmYRt4FHDpQkhnIjusUVp0O"

# Проверьте локально
cd backend && npm run build
cd ../frontend && npm run build

# Если ошибки - исправьте их и коммитьте
```

### ❌ "Cannot connect to database"
```powershell
# Проверьте переменные
vercel env ls --token="4cmYRt4FHDpQkhnIjusUVp0O"

# Убедитесь что DATABASE_URL есть и правильная
# Проверьте что БД доступна из интернета
```

### ❌ "CORS error в браузере"
- Проверьте что CORS_ORIGIN = ваш Vercel URL
- Не забывайте https://

### ❌ "Приложение грузится но ничего не работает"
```powershell
# Откройте DevTools в браузере (F12)
# Смотрите Network и Console вкладки
# Проверьте что API URL правильный
```

---

## 📞 ВАЖНЫЕ ССЫЛКИ

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Ваш проект**: https://vercel.com/dashboard/projects/crm-system
- **Логи проекта**: https://vercel.com/dashboard/projects/crm-system/deployments
- **Документация**: https://vercel.com/docs

---

## 📚 ДОПОЛНИТЕЛЬНАЯ ДОКУМЕНТАЦИЯ

В папке проекта вы найдёте:

1. **QUICK_DEPLOY.md** - быстрый старт на 5 минут
2. **VERCEL_DEPLOYMENT.md** - полное руководство (30+ минут)
3. **VERCEL_CHECKLIST.md** - чек-лист подготовки
4. **VERCEL_SUMMARY.md** - полная сводка всего

---

## 🎯 КОМАНДЫ (ШПАРГАЛКА)

```powershell
# Базовые
vercel --prod                                    # Развернуть
vercel logs                                      # Смотреть логи
vercel status                                    # Статус
vercel deployments                               # История развёртываний

# Переменные окружения
vercel env add VAR_NAME "value"                  # Добавить
vercel env ls                                    # Список
vercel env rm VAR_NAME                           # Удалить

# Git коммиты
git add .                                        # Добавить файлы
git commit -m "Message"                          # Коммитить
git push origin main                             # Отправить
```

---

## 💾 АВТОМАТИЗАЦИЯ (ОПЦИОНАЛЬНО)

Если не хотите вводить команды - используйте скрипт:

```powershell
# Windows PowerShell
.\deploy-to-vercel.ps1

# Скрипт сам сделает всё!
```

---

## 🎓 РЕКОМЕНДУЕМАЯ ПОСЛЕДОВАТЕЛЬНОСТЬ

```
1. Создать GitHub репозиторий
   ↓
2. Отправить код в GitHub
   ↓
3. Создать PostgreSQL базу
   ↓
4. Запустить vercel --prod
   ↓
5. Установить переменные окружения
   ↓
6. Запустить vercel --prod ещё раз
   ↓
7. Проверить приложение работает
   ↓
8. Коммитить изменения → автоматический redeploy
```

---

## 🎉 ГОТОВО!

**После выполнения всех шагов ваше приложение будет доступно на:**

```
https://crm-system.vercel.app
```

Каждый пуш в GitHub → автоматическое развёртывание на Vercel ✨

---

## 📞 ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ

**Q: Нужно ли платить за Vercel?**  
A: Нет, Hobby план бесплатный для персональных проектов

**Q: Нужно ли платить за PostgreSQL?**  
A: Vercel Postgres имеет бесплатный уровень (500 MB)

**Q: Можно ли использовать другую БД?**  
A: Да - Supabase, Railway, Neon - все подходят

**Q: Будет ли приложение работать 24/7?**  
A: Да, Vercel работает 24/7, Hobby план достаточен для тестирования

**Q: Как откатиться на старую версию?**  
A: `vercel rollback` или выбрать версию в Dashboard

---

**Ваш проект полностью готов к развёртыванию!** ✅

Если возникли вопросы - смотрите документацию в папке проекта или обратитесь в Vercel Support.

*Успешного развёртывания! 🚀*
