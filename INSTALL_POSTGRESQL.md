# 🔧 ИНСТРУКЦИЯ ПО УСТАНОВКЕ POSTGRESQL

## ⚠️ PostgreSQL не найден в системе

Для полноценной работы CRM системы необходимо установить PostgreSQL.

## 📥 Установка PostgreSQL на Windows

### Вариант 1: Официальный установщик (рекомендуется)

1. **Скачайте PostgreSQL:**
   - Перейдите на https://www.postgresql.org/download/windows/
   - Или прямая ссылка: https://www.enterprisedb.com/downloads/postgres-postgresql-downloads
   - Скачайте версию 14.x или выше для Windows x86-64

2. **Запустите установщик:**
   - Запустите скачанный .exe файл
   - Нажмите "Next" на приветственном экране
   
3. **Выберите компоненты:**
   - ✅ PostgreSQL Server
   - ✅ pgAdmin 4 (графический интерфейс)
   - ✅ Command Line Tools
   - ✅ Stack Builder (опционально)
   
4. **Выберите директорию:**
   - По умолчанию: `C:\Program Files\PostgreSQL\14`
   - Нажмите "Next"
   
5. **Выберите директорию для данных:**
   - По умолчанию: `C:\Program Files\PostgreSQL\14\data`
   - Нажмите "Next"
   
6. **Установите пароль:**
   - Введите пароль для superuser (postgres)
   - **ЗАПОМНИТЕ ЭТОТ ПАРОЛЬ!** Например: `postgres123`
   - Подтвердите пароль
   
7. **Порт:**
   - Оставьте порт по умолчанию: `5432`
   - Нажмите "Next"
   
8. **Локаль:**
   - Выберите "Default locale"
   - Нажмите "Next"
   
9. **Завершение:**
   - Нажмите "Next" -> "Next" -> "Finish"
   - PostgreSQL установлен!

### Вариант 2: Chocolatey (для продвинутых)

```powershell
# Установка через Chocolatey
choco install postgresql14

# После установки запустите сервис
net start postgresql-x64-14
```

## ✅ Проверка установки

После установки откройте **новый терминал PowerShell** (важно!) и выполните:

```powershell
# Проверка версии
psql --version

# Должно вывести: psql (PostgreSQL) 14.x
```

## 🗄️ Создание базы данных для CRM

После установки PostgreSQL выполните следующие команды:

### 1. Создайте базу данных

```powershell
# Подключитесь к PostgreSQL (введите пароль, который установили)
psql -U postgres

# В консоли PostgreSQL выполните:
CREATE DATABASE crm_calls_db;

# Выйдите из консоли
\q
```

### 2. Загрузите схему

```powershell
# Перейдите в папку проекта
cd "C:\Users\user\Desktop\my crm\v1"

# Загрузите SQL схему
psql -U postgres -d crm_calls_db -f backend/src/db/schema.sql

# Введите пароль postgres
```

### 3. Настройте .env файл

Откройте файл `backend/.env` и укажите данные подключения:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=crm_calls_db
DB_USER=postgres
DB_PASSWORD=ваш_пароль_который_установили

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server
PORT=5000

# Admin (по умолчанию)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

## 🎯 Альтернатива: Docker PostgreSQL

Если у вас установлен Docker, можно быстро запустить PostgreSQL:

```powershell
# Запуск PostgreSQL в Docker
docker run --name crm-postgres `
  -e POSTGRES_PASSWORD=postgres123 `
  -e POSTGRES_DB=crm_calls_db `
  -p 5432:5432 `
  -d postgres:14

# Загрузка схемы
docker exec -i crm-postgres psql -U postgres -d crm_calls_db < backend/src/db/schema.sql
```

## 📞 Если возникли проблемы

### Проблема: psql не найден после установки

**Решение:** Добавьте PostgreSQL в PATH:

1. Откройте "Системные переменные среды"
2. Нажмите "Переменные среды"
3. В "Системные переменные" найдите "Path"
4. Нажмите "Изменить"
5. Добавьте: `C:\Program Files\PostgreSQL\14\bin`
6. Нажмите OK
7. **Перезапустите PowerShell**

### Проблема: Не могу подключиться к PostgreSQL

**Решение:**
```powershell
# Проверьте, запущен ли сервис
Get-Service -Name postgresql*

# Если не запущен, запустите:
Start-Service postgresql-x64-14
```

## ✅ Что дальше?

После успешной установки PostgreSQL и создания базы данных:

1. Убедитесь, что PostgreSQL запущен
2. База данных `crm_calls_db` создана
3. Схема загружена из `backend/src/db/schema.sql`
4. Файл `backend/.env` настроен с правильными данными
5. Запустите проект командами из QUICKSTART.md

## 📚 Полезные ссылки

- [PostgreSQL официальный сайт](https://www.postgresql.org/)
- [PostgreSQL документация](https://www.postgresql.org/docs/)
- [pgAdmin (GUI для PostgreSQL)](https://www.pgadmin.org/)

---

**После установки PostgreSQL вернитесь к QUICKSTART.md для запуска проекта!**
