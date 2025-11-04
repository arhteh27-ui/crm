# 🚀 Краткое руководство по развертыванию CRM базы данных

## Быстрый старт (5 минут)

После установки PostgreSQL 18 выполните следующие команды:

### 1. Перейдите в папку проекта
```powershell
cd "C:\Users\user\Desktop\my crm\v1\backend"
```

### 2. Установите зависимости
```powershell
npm install
```

### 3. Обновите пароль в setup-db.js
Откройте файл `setup-db.js` и измените пароль на свой:
```javascript
password: 'ВАШ_ПАРОЛЬ_POSTGRESQL'
```

### 4. Запустите автоматическую настройку
```powershell
node setup-db.js
```

### 5. Настройте .env файл
```powershell
copy .env.example .env
```

Откройте `.env` и обновите пароль:
```env
DB_PASSWORD=ВАШ_ПАРОЛЬ_POSTGRESQL
```

### 6. Запустите сервер
```powershell
npm run dev
```

## ✅ Проверка успешности

Если все настроено правильно, вы увидите:
```
✅ Database connected successfully
✅ Database connection pool initialized
🚀 Server running on port 5000
```

## 🔑 Учетные данные

- **База данных**: `crm_calls_db`
- **Администратор**: `admin` / `admin123`
- **Порт сервера**: 5000

## 🔧 Если что-то пошло не так

### Ошибка: "столбец не существует"
```powershell
# Примените дополнительные миграции
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -f "src\db\migrations\add_database_notes.sql"
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -f "add_missing_fields.sql"
```

### Ошибка: "Invalid credentials"
```powershell
# Обновите пароль администратора
node update-admin-password.js
```

### Ошибка подключения к PostgreSQL
1. Проверьте запущен ли PostgreSQL: `Get-Service postgresql*`
2. Запустите службу: `Start-Service postgresql-x64-18`
3. Проверьте пароль в настройках

## 📞 Поддержка

- Полная документация: `POSTGRESQL_DATABASE_GUIDE.md`
- Быстрый старт: `QUICKSTART.md`
- Установка PostgreSQL: `INSTALL_POSTGRESQL.md`