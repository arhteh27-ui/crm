# 🗄️ Полное руководство по созданию базы данных PostgreSQL для CRM системы

## 📋 Обзор проекта

Данная CRM система представляет собой полнофункциональное веб-приложение для управления звонками клиентам, построенное на современном стеке технологий:

- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + TypeScript + Tailwind CSS  
- **База данных**: PostgreSQL 18.0
- **ORM**: Native PostgreSQL driver (pg)
- **Аутентификация**: JWT токены с ролевой системой
- **API**: RESTful API с role-based access control

## 🔐 Система ролей

### Роли пользователей
1. **Администратор (admin)** - полный доступ ко всем функциям
   - Управление пользователями
   - Просмотр глобальной статистики
   - Управление базами данных
   - Доступ к статистике всех операторов

2. **Менеджер (manager)** - ограниченный доступ
   - Работа только со своими клиентами
   - Просмотр только личной статистики
   - История только своих звонков
   - Добавление заметок к клиентам

## 🏗️ Архитектура базы данных

### Основные таблицы

1. **`users`** - Пользователи системы (админы, менеджеры)
2. **`databases`** - Загруженные CSV базы клиентов
3. **`clients`** - Клиенты из загруженных баз
4. **`call_history`** - История звонков (с полной информацией)
5. **`client_notes`** - Заметки по клиентам
6. **`call_filters`** - Фильтры для распределения звонков

### Новые поля и функциональность
- Добавлена поддержка нескольких телефонов (phone, phone1, phone2, phone3)
- Callback поля для обратных звонков
- Расширенная система статусов звонков
- Индексы для оптимизации производительности

---

## 💾 Системные требования

### Минимальные требования
- PostgreSQL 18.0+
- Windows 10/11
- 4GB RAM
- 10GB свободного места на диске

### Рекомендуемые требования
- PostgreSQL 18.0+
- Windows 10/11
- 8GB RAM
- 20GB свободного места на диске

---

## 📥 Установка PostgreSQL

### Способ 1: Официальный установщик (Рекомендуется)

#### Шаг 1: Скачивание

1. Перейдите на официальный сайт: https://www.postgresql.org/download/windows/
2. Нажмите "Download the installer" 
3. Выберите версию PostgreSQL 18.0 для Windows x86-64
4. Скачайте файл (примерно 400MB)

#### Шаг 2: Установка

1. **Запустите установщик** от имени администратора
2. **Приветствие**: Нажмите "Next"
3. **Директория установки**: 
   ```
   C:\Program Files\PostgreSQL\14
   ```
   Нажмите "Next"

4. **Выбор компонентов**:
   - ✅ PostgreSQL Server
   - ✅ pgAdmin 4 (веб-интерфейс для управления)
   - ✅ Stack Builder
   - ✅ Command Line Tools
   
5. **Директория данных**:
   ```
   C:\Program Files\PostgreSQL\14\data
   ```
   Нажмите "Next"

6. **Пароль superuser (postgres)**:
   - Введите надежный пароль (например: `postgres123`)
   - **⚠️ ОБЯЗАТЕЛЬНО ЗАПОМНИТЕ ЭТОТ ПАРОЛЬ!**
   - Подтвердите пароль

7. **Порт**:
   - Оставьте по умолчанию: `5432`
   - Нажмите "Next"

8. **Локаль**:
   - Выберите "Russian, Russia" или "Default locale"
   - Нажмите "Next"

9. **Завершение**:
   - Просмотрите настройки
   - Нажмите "Next" → "Next" → "Finish"

#### Шаг 3: Проверка установки

Откройте новый PowerShell и выполните:

```powershell
# Проверка версии PostgreSQL
psql --version

# Ожидаемый результат:
# psql (PostgreSQL) 14.10
```

### Способ 2: Chocolatey (для продвинутых пользователей)

```powershell
# Установка Chocolatey (если не установлен)
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Установка PostgreSQL
choco install postgresql14 --params '/Password:postgres123'

# Запуск службы
net start postgresql-x64-14
```

### Способ 3: Docker (для разработчиков)

```powershell
# Запуск PostgreSQL в Docker
docker run --name crm-postgres -e POSTGRES_PASSWORD=postgres123 -e POSTGRES_DB=crm_calls_db -p 5432:5432 -d postgres:14

# Проверка контейнера
docker ps
```

---

## 🛠️ Настройка PostgreSQL

### Настройка переменных окружения

1. Откройте "Панель управления" → "Система" → "Дополнительные параметры системы"
2. Нажмите "Переменные среды"
3. В "Системные переменные" найдите `Path` и нажмите "Изменить"
4. Добавьте путь к PostgreSQL:
   ```
   C:\Program Files\PostgreSQL\14\bin
   ```
5. Нажмите "ОК" и перезапустите терминал

### Настройка postgres.conf

Файл находится в: `C:\Program Files\PostgreSQL\14\data\postgresql.conf`

```conf
# Основные настройки производительности
max_connections = 100
shared_buffers = 128MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 4GB

# Логирование
logging_collector = on
log_destination = 'csvlog'
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_statement = 'all'
log_duration = on
log_line_prefix = '%t [%p-%l] %q%u@%d '

# Подключения
listen_addresses = 'localhost'
port = 5432

# Кодировка
default_text_search_config = 'pg_catalog.russian'
```

### Настройка pg_hba.conf

Файл находится в: `C:\Program Files\PostgreSQL\14\data\pg_hba.conf`

```conf
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# IPv4 local connections:
host    all             all             127.0.0.1/32            md5
host    all             all             localhost               md5

# IPv6 local connections:
host    all             all             ::1/128                 md5

# Local connections
local   all             all                                     md5
```

---

## 🗃️ Создание базы данных для CRM

### Метод 1: Через командную строку

```powershell
# Подключение к PostgreSQL
psql -U postgres

# Создание базы данных
CREATE DATABASE crm_calls_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Russian_Russia.1251'
    LC_CTYPE = 'Russian_Russia.1251'
    TEMPLATE = template0;

# Создание пользователя для приложения
CREATE USER crm_user WITH PASSWORD 'crm_password_2024';

# Предоставление прав
GRANT ALL PRIVILEGES ON DATABASE crm_calls_db TO crm_user;

# Подключение к созданной базе
\c crm_calls_db

# Предоставление прав на схему
GRANT ALL ON SCHEMA public TO crm_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO crm_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO crm_user;

# Выход
\q
```

### Метод 2: Автоматический скрипт

Создайте файл `create_database.sql`:

```sql
-- Создание базы данных CRM
CREATE DATABASE crm_calls_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'C'
    LC_CTYPE = 'C'
    TEMPLATE = template0;

-- Создание пользователя
CREATE USER crm_user WITH 
    PASSWORD 'crm_password_2024'
    CREATEDB
    NOCREATEROLE;

-- Предоставление прав
GRANT ALL PRIVILEGES ON DATABASE crm_calls_db TO crm_user;
```

Выполните:

```powershell
psql -U postgres -f create_database.sql
```

---

## 📊 Структура базы данных

### Схема таблиц (ОБНОВЛЕНО)

#### 1. Таблица `users` - Пользователи системы

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'manager')),
  avatar_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. Таблица `databases` - Загруженные базы клиентов

```sql
CREATE TABLE databases (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_clients INTEGER DEFAULT 0,
  assigned_clients INTEGER DEFAULT 0,
  uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT  -- ДОБАВЛЕНО: Поле для заметок к базе данных
);
```

#### 3. Таблица `clients` - Клиенты (РАСШИРЕНА)

```sql
CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  database_id INTEGER REFERENCES databases(id) ON DELETE CASCADE,
  assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
  
  -- Основные данные клиента (из CSV)
  ceo_name VARCHAR(500),
  company_name VARCHAR(500),
  company_inn VARCHAR(50),
  postal_code VARCHAR(20),
  region VARCHAR(255),
  address_rest TEXT,
  authorized_capital VARCHAR(255),
  main_activity TEXT,
  source_url TEXT,
  
  -- Контактные данные (множественные поля)
  phone VARCHAR(50),
  phone_data TEXT,
  phone1 VARCHAR(50),
  phone1_data TEXT,
  phone2 VARCHAR(50),
  phone2_data TEXT,
  phone3 VARCHAR(50),
  phone3_data TEXT,
  
  -- Адреса (множественные поля)
  address TEXT,
  address_data TEXT,
  address1 TEXT,
  address1_data TEXT,
  address2 TEXT,
  address2_data TEXT,
  address3 TEXT,
  address3_data TEXT,
  address4 TEXT,
  address4_data TEXT,
  
  -- Email адреса (множественные поля)
  email VARCHAR(255),
  email_data TEXT,
  email1 VARCHAR(255),
  email1_data TEXT,
  email2 VARCHAR(255),
  email2_data TEXT,
  email3 VARCHAR(255),
  email3_data TEXT,
  email4 VARCHAR(255),
  email4_data TEXT,
  
  -- Документы
  passport TEXT,
  passport_data TEXT,
  birthdate VARCHAR(50),
  birthdate_data TEXT,
  snils VARCHAR(50),
  snils_data TEXT,
  inn VARCHAR(50),
  inn_data TEXT,
  
  -- Дополнительная информация
  vehicles TEXT,
  social TEXT,
  relatives TEXT,
  tags TEXT,
  
  -- Статус звонка (8 статусов)
  call_status VARCHAR(50),
  
  -- Перезвоны (ДОБАВЛЕНО)
  callback_datetime TIMESTAMP,  -- Дата и время перезвона
  callback_notes TEXT,          -- Заметки к перезвону
  
  -- Передача другому менеджеру
  transferred_to INTEGER REFERENCES users(id) ON DELETE SET NULL,
  transfer_date TIMESTAMP,
  transferred_notes TEXT,       -- ДОБАВЛЕНО: Заметки к передаче
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4. Таблица `call_history` - История звонков

```sql
CREATE TABLE call_history (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  call_status VARCHAR(50) NOT NULL,
  call_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  duration INTEGER DEFAULT 0, -- в секундах
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. Таблица `client_notes` - Заметки по клиентам

```sql
CREATE TABLE client_notes (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  note_text TEXT NOT NULL,  -- ВАЖНО: Поле называется note_text, не note
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 6. Таблица `call_filters` - Фильтры распределения

```sql
CREATE TABLE call_filters (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  database_ids INTEGER[] NOT NULL, -- массив ID баз
  user_ids INTEGER[],              -- массив ID пользователей
  statuses VARCHAR(50)[],          -- массив статусов для фильтрации
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🚀 Инициализация базы данных

### Автоматическая инициализация (РЕКОМЕНДУЕТСЯ)

Мы создали улучшенный скрипт для автоматической настройки базы данных:

```powershell
# Перейдите в папку backend
cd "C:\Users\user\Desktop\my crm\v1\backend"

# Установите зависимости (если не установлены)
npm install

# Выполните полную инициализацию
node setup-db.js
```

Этот скрипт:
- ✅ Удаляет существующую базу данных (если есть)
- ✅ Создает новую базу `crm_calls_db`
- ✅ Загружает полную схему таблиц
- ✅ Создает администратора с логином `admin` и паролем `admin123`
- ✅ Применяет все необходимые миграции

### Ручная инициализация

Если предпочитаете ручную настройку:

1. **Создайте базу данных**:
```powershell
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres -h localhost -p 5432 --encoding=UTF8 crm_calls_db
```

2. **Загрузите основную схему**:
```powershell
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -f "schema_english.sql"
```

3. **Примените обязательные миграции**:
```powershell
# Добавление поля notes в таблицу databases
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -f "src\db\migrations\add_database_notes.sql"

# Добавление полей callback в таблицу clients
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -f "add_missing_fields.sql"
```

4. **Обновите пароль администратора** (при необходимости):
```powershell
node update-admin-password.js
```

### Проверка успешной инициализации

После инициализации проверьте создание всех таблиц:

```powershell
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "\dt"
```

Ожидаемый результат - 6 таблиц:
```
              List of tables
 Schema |     Name     | Type  |  Owner
--------+--------------+-------+----------
 public | call_filters | table | postgres
 public | call_history | table | postgres
 public | client_notes | table | postgres
 public | clients      | table | postgres
 public | databases    | table | postgres
 public | users        | table | postgres
```

Проверьте пользователя admin:
```powershell
$env:PGPASSWORD="ваш_пароль"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "SELECT username, full_name, role FROM users;"
```

Ожидаемый результат:
```
 username |     full_name      | role
----------+--------------------+-------
 admin    | Main Administrator | admin
```

---

## ⚙️ Конфигурация приложения

### Файл .env для backend

Создайте файл `backend/.env` на основе `backend/.env.example`:

```env
# Конфигурация сервера
PORT=5000
NODE_ENV=development

# Конфигурация базы данных PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=crm_calls_db
DB_USER=postgres
DB_PASSWORD=Qweras190!

# JWT Secret для авторизации (ОБЯЗАТЕЛЬНО измените в продакшене)
JWT_SECRET=crm_super_secret_jwt_key_2024_production

# Настройки файлов
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760

# Логирование
LOG_LEVEL=info
```

### Проверка подключения

Запустите тест подключения:

```powershell
cd backend
npm run dev
```

Ожидаемый вывод при успешном подключении:
```
✅ Database connected successfully
✅ Database connection pool initialized
🚀 Server running on port 5000
```

### Учетные данные по умолчанию

После инициализации базы данных:

**Администратор:**
- Логин: `admin`
- Пароль: `admin123`

**Параметры подключения к базе:**
- Хост: `localhost`
- Порт: `5432`
- База данных: `crm_calls_db`
- Пользователь: `postgres`
- Пароль: `Qweras190!` (или ваш пароль PostgreSQL)

### Важные исправления и миграции

В процессе настройки были выявлены и исправлены следующие проблемы:

#### 1. Отсутствующий столбец `notes` в таблице `databases`

**Проблема**: Ошибка `столбец "notes" в таблице "databases" не существует`

**Решение**: Применена миграция `add_database_notes.sql`
```sql
ALTER TABLE databases ADD COLUMN IF NOT EXISTS notes TEXT;
```

#### 2. Несоответствие названий полей в `client_notes`

**Проблема**: Код использует поле `note`, а в БД поле называется `note_text`

**Решение**: Исправлены SQL запросы в `client.controller.ts`:
```sql
-- Было:
INSERT INTO client_notes (client_id, user_id, note)

-- Стало:
INSERT INTO client_notes (client_id, user_id, note_text)
```

#### 3. Отсутствующие поля для callback и transfer

**Проблема**: Код использует поля `callback_datetime`, `callback_notes`, `transferred_notes`, которых не было в схеме

**Решение**: Добавлены недостающие столбцы:
```sql
ALTER TABLE clients ADD COLUMN IF NOT EXISTS callback_datetime TIMESTAMP;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS callback_notes TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS transferred_notes TEXT;
```

#### 4. Проблема с хешем пароля администратора

**Проблема**: Неверный хеш пароля в базе данных

**Решение**: Создан скрипт `update-admin-password.js` для обновления пароля

### Файлы миграций

Все необходимые миграции находятся в папке `backend/`:

1. `setup-db.js` - Полная инициализация базы данных
2. `schema_english.sql` - Основная схема без русских символов
3. `src/db/migrations/add_database_notes.sql` - Добавление поля notes
4. `add_missing_fields.sql` - Добавление полей callback и transfer
5. `update-admin-password.js` - Обновление пароля администратора

### Индексы базы данных

```sql
-- Основные индексы (уже включены в схему)
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_clients_assigned_to ON clients(assigned_to);
CREATE INDEX idx_clients_database_id ON clients(database_id);
CREATE INDEX idx_clients_call_status ON clients(call_status);
CREATE INDEX idx_call_history_client_id ON call_history(client_id);
CREATE INDEX idx_call_history_user_id ON call_history(user_id);
CREATE INDEX idx_client_notes_client_id ON client_notes(client_id);

-- Дополнительные индексы для оптимизации
CREATE INDEX idx_clients_phone ON clients(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_clients_company_name ON clients(company_name) WHERE company_name IS NOT NULL;
CREATE INDEX idx_clients_created_at ON clients(created_at);
CREATE INDEX idx_call_history_call_date ON call_history(call_date);
```

### Настройки PostgreSQL для производительности

```sql
-- Анализ таблиц для оптимизации планировщика запросов
ANALYZE users;
ANALYZE databases;
ANALYZE clients;
ANALYZE call_history;
ANALYZE client_notes;
ANALYZE call_filters;

-- Обновление статистики
UPDATE pg_stat_user_tables SET n_tup_upd = 0, n_tup_del = 0;
```

---

## 🔒 Безопасность базы данных

### Создание роли для приложения

```sql
-- Создание роли с ограниченными правами
CREATE ROLE crm_app_role;

-- Предоставление необходимых прав
GRANT CONNECT ON DATABASE crm_calls_db TO crm_app_role;
GRANT USAGE ON SCHEMA public TO crm_app_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO crm_app_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO crm_app_role;

-- Создание пользователя приложения
CREATE USER crm_app WITH PASSWORD 'secure_app_password_2024';
GRANT crm_app_role TO crm_app;
```

### Настройка SSL (опционально)

Для продакшена рекомендуется настроить SSL:

```conf
# В postgresql.conf
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
ssl_ca_file = 'root.crt'
```

---

## 🔧 Обслуживание базы данных

### Регулярное обслуживание

```sql
-- Очистка и анализ таблиц (выполнять еженедельно)
VACUUM ANALYZE users;
VACUUM ANALYZE databases;
VACUUM ANALYZE clients;
VACUUM ANALYZE call_history;
VACUUM ANALYZE client_notes;
VACUUM ANALYZE call_filters;

-- Переиндексация (выполнять ежемесячно)
REINDEX DATABASE crm_calls_db;
```

### Резервное копирование

```powershell
# Создание резервной копии
pg_dump -U postgres -h localhost crm_calls_db > backup_$(Get-Date -Format "yyyy-MM-dd_HH-mm-ss").sql

# Восстановление из резервной копии
psql -U postgres -d crm_calls_db < backup_2024-11-03_14-30-00.sql
```

### Мониторинг размера базы

```sql
-- Размер базы данных
SELECT pg_size_pretty(pg_database_size('crm_calls_db'));

-- Размер таблиц
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

## 🐛 Устранение неполадок

### Частые проблемы и решения

#### Проблема: PostgreSQL не запускается

**Решение:**
```powershell
# Проверка статуса службы
Get-Service postgresql*

# Запуск службы
Start-Service postgresql-x64-14

# Или через командную строку
net start postgresql-x64-14
```

#### Проблема: Ошибка подключения

**Симптомы:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Решение:**
1. Проверьте запущен ли PostgreSQL
2. Проверьте настройки в `postgresql.conf`:
   ```conf
   listen_addresses = 'localhost'
   port = 5432
   ```
3. Перезапустите PostgreSQL

#### Проблема: Ошибка аутентификации

**Симптомы:**
```
Error: password authentication failed for user "postgres"
```

**Решение:**
1. Сбросьте пароль:
```powershell
# Остановите PostgreSQL
net stop postgresql-x64-14

# Запустите в режиме single-user
postgres --single -D "C:\Program Files\PostgreSQL\14\data" crm_calls_db

# Измените пароль
ALTER USER postgres PASSWORD 'новый_пароль';
```

#### Проблема: База данных не создается

**Решение:**
```sql
-- Проверьте существующие базы
\l

-- Создайте базу с явным указанием кодировки
CREATE DATABASE crm_calls_db
    WITH 
    ENCODING = 'UTF8'
    LC_COLLATE = 'C'
    LC_CTYPE = 'C'
    TEMPLATE = template0;
```

---

## 📚 Дополнительные ресурсы

### Полезные команды PostgreSQL

```sql
-- Информация о базе данных
\l
\dt        -- Список таблиц
\d table   -- Структура таблицы
\du        -- Список пользователей

-- Статистика использования
SELECT * FROM pg_stat_user_tables;
SELECT * FROM pg_stat_user_indexes;

-- Активные подключения
SELECT * FROM pg_stat_activity;

-- Информация о блокировках
SELECT * FROM pg_locks;
```

### Инструменты для работы с PostgreSQL

1. **pgAdmin 4** - Веб-интерфейс (устанавливается вместе с PostgreSQL)
2. **DBeaver** - Универсальный клиент для баз данных
3. **VS Code PostgreSQL Extension** - Расширение для VS Code

### Ссылки на документацию

- [Официальная документация PostgreSQL](https://www.postgresql.org/docs/)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Node.js pg библиотека](https://node-postgres.com/)

---

### Чек-лист развертывания (ОБНОВЛЕН)

#### Базовая установка
- [ ] PostgreSQL 18.0+ установлен
- [ ] Служба PostgreSQL запущена
- [ ] Переменные окружения настроены
- [ ] Порт 5432 доступен

#### Настройка базы данных
- [ ] База данных `crm_calls_db` создана
- [ ] SQL схема загружена (6 таблиц)
- [ ] Применена миграция `add_database_notes.sql`
- [ ] Применена миграция `add_missing_fields.sql`
- [ ] Пользователь admin создан и пароль обновлен

#### Проверка структуры таблиц
- [ ] Таблица `databases` содержит поле `notes`
- [ ] Таблица `clients` содержит поля `callback_datetime`, `callback_notes`, `transferred_notes`
- [ ] Таблица `client_notes` использует поле `note_text`
- [ ] Все индексы созданы

#### Настройка приложения
- [ ] Backend сервер запущен (порт 5000)
- [ ] Frontend сервер запущен (порт 3000) 
- [ ] JWT токены настроены
- [ ] Ролевая система активирована

#### Тестирование системы
- [ ] Вход под администратором работает
- [ ] Вход под менеджером работает  
- [ ] Глобальная статистика доступна только админам
- [ ] Личная статистика работает для менеджеров
- [ ] История звонков отображается корректно

---

## 🧪 Команды для тестирования

### Быстрая проверка базы данных
```bash
# Подключение к базе
$env:PGPASSWORD="Qweras190!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db

# Проверка пользователей
SELECT id, username, role FROM users;

# Проверка звонков менеджера
SELECT call_status, COUNT(*) FROM call_history WHERE user_id = 2 GROUP BY call_status;

# Проверка структуры таблиц
\dt

# Выход
\q
```

### Тестирование API endpoints
```bash
# Тест логина (замените на реальные данные)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your_password"}'

# Тест статистики администратора (добавьте токен)
curl -X GET http://localhost:5000/api/statistics/global \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Тест статистики менеджера (добавьте токен менеджера)
curl -X GET http://localhost:5000/api/statistics/manager/personal \
  -H "Authorization: Bearer MANAGER_JWT_TOKEN"
```

### Исправление проблем с данными
```sql
-- Исправить кодировку статусов (если нужно)
UPDATE call_history 
SET call_status = 'взял код' 
WHERE call_status LIKE '%???%' AND LENGTH(call_status) = 8;

UPDATE call_history 
SET call_status = 'не дозвон' 
WHERE call_status LIKE '%???%' AND LENGTH(call_status) = 9;

-- Добавить тестовые данные для проверки
INSERT INTO call_history (client_id, user_id, call_status, call_date, duration)
VALUES 
(1, 2, 'взял код', NOW(), 120),
(2, 2, 'не дозвон', NOW() - INTERVAL '1 hour', 0),
(3, 2, 'перезвон', NOW() - INTERVAL '2 hours', 45);
```

---

## 🔄 API Endpoints и Ролевая Система

### Аутентификация
- `POST /api/auth/login` - Вход в систему
- `GET /api/auth/me` - Получение информации о текущем пользователе

### Статистика (Role-based)

#### Для администраторов (admin)
- `GET /api/statistics/global` - Глобальная статистика всех операторов
- `GET /api/statistics/calls-by-date` - Статистика звонков по датам
- `GET /api/statistics/managers-comparison` - Сравнение менеджеров

#### Для менеджеров (manager)
- `GET /api/statistics/manager/personal` - Личная статистика менеджера
- `GET /api/statistics/manager/call-history` - История звонков менеджера

### Middleware защиты
- `requireAdmin` - Доступ только для администраторов
- `requireManager` - Доступ только для менеджеров
- `requireAdminOrManager` - Доступ для обеих ролей

### Структура ответов API

#### Личная статистика менеджера
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalCalls": 11,
      "successfulCalls": 3,
      "averageCallDuration": 0,
      "callsByStatus": {
        "взял код": 3,
        "не дозвон": 8
      }
    },
    "callsPerSuccess": 3.67,
    "cutCalls": 0,
    "efficiencyPercent": 27.27
  }
}
```

#### История звонков менеджера
```json
{
  "success": true,
  "data": {
    "calls": [
      {
        "id": 1,
        "client_name": "Карерманов Хасан Мусаевич",
        "client_phone": "79251977662",
        "call_status": "взял код",
        "call_date": "2025-11-03T10:19:00.000Z",
        "call_duration": 0,
        "notes": null
      }
    ],
    "pagination": {
      "total": 11,
      "limit": 100,
      "offset": 0,
      "has_more": false
    }
  }
}
```

---

## 🎯 Статусы звонков

### Основные статусы
- `взял код` - Успешный звонок, клиент взял документы
- `не дозвон` - Не удалось дозвониться до клиента
- `срез` - Клиент положил трубку
- `автоответчик` - Попали на автоответчик
- `не дожал` - Не дожали до конца разговора
- `другой человек` - Ответил не тот человек
- `перезвон` - Нужен повторный звонок
- `передать` - Передано другому оператору
- `питон` - Неопределенный статус

### Цветовая схема статусов
- Успешные: `#ffd700` (золотой)
- Неуспешные: `#E53E3E` (красный)
- Ожидание: `#36a2eb` (синий)
- Передача: `#5AE37D` (зеленый)

---

## 🔧 Устранение проблем

### Проблемы с кодировкой

#### Проблема: Русские символы отображаются как "??????"
**Решение:**
```sql
-- Проверить кодировку базы
SELECT datname, encoding, datcollate, datctype FROM pg_database WHERE datname = 'crm_calls_db';

-- Если нужно, пересоздать базу с правильной кодировкой
DROP DATABASE IF EXISTS crm_calls_db;
CREATE DATABASE crm_calls_db 
    WITH ENCODING 'UTF8' 
    LC_COLLATE = 'en_US.UTF-8' 
    LC_CTYPE = 'en_US.UTF-8';
```

#### Исправление существующих данных:
```sql
-- Обновить статусы звонков с правильной кодировкой
UPDATE call_history SET call_status = 'взял код' WHERE call_status LIKE '%???%' AND LENGTH(call_status) = 8;
UPDATE call_history SET call_status = 'не дозвон' WHERE call_status LIKE '%???%' AND LENGTH(call_status) = 9;
```

### Проблемы с ролевым доступом

#### Проблема: Менеджеры видят глобальную статистику
**Решение:** Проверить middleware в роутах
```typescript
// Правильная настройка роутов
router.get('/global', requireAdmin, getGlobalStatistics);
router.get('/manager/personal', requireManager, getManagerPersonalStats);
```

#### Проблема: API возвращает 500 ошибку
**Решение:** Проверить логи сервера и структуру таблиц
```bash
# Проверить логи Node.js сервера
npm run dev

# Проверить подключение к базе
psql -U postgres -h localhost -p 5432 -d crm_calls_db -c "SELECT version();"
```

---

## 📊 Производительность и оптимизация

### Созданные индексы
```sql
-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_call_history_user_id ON call_history(user_id);
CREATE INDEX IF NOT EXISTS idx_call_history_client_id ON call_history(client_id);
CREATE INDEX IF NOT EXISTS idx_call_history_call_date ON call_history(call_date);
CREATE INDEX IF NOT EXISTS idx_clients_assigned_to ON clients(assigned_to);
CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients(phone);
```

### Рекомендации по производительности
1. Регулярно обновлять статистику таблиц: `ANALYZE;`
2. Периодически очищать старые данные
3. Мониторить медленные запросы
4. Использовать connection pooling

---

## 🚀 Обновления системы

### Последние изменения (Ноябрь 2025)
- ✅ Добавлена ролевая система (admin/manager)
- ✅ Реализованы эндпоинты для личной статистики менеджеров
- ✅ Исправлены проблемы с кодировкой русских символов
- ✅ Добавлена защита API через middleware
- ✅ Обновлен интерфейс статистики для разных ролей
- ✅ Добавлены новые поля в таблицы для расширенной функциональности

### Текущее состояние (Ноябрь 2025)
- **База данных**: PostgreSQL 18.0, полностью настроена и работает
- **Backend**: Node.js сервер с ролевой системой, API endpoints защищены
- **Frontend**: React приложение с адаптивным интерфейсом для разных ролей
- **Аутентификация**: JWT токены, защищенные роуты
- **Статистика**: Раздельная для админов и менеджеров

### Известные проблемы и решения

#### ✅ РЕШЕНО: Проблема с кодировкой статусов
- **Проблема**: Русские статусы отображались как "?????"
- **Решение**: Обновлены записи в базе с правильной кодировкой UTF-8

#### ✅ РЕШЕНО: Менеджеры видели глобальную статистику  
- **Проблема**: Нарушение безопасности - менеджеры имели доступ к данным других операторов
- **Решение**: Реализованы middleware `requireAdmin` и `requireManager` для защиты API

#### ✅ РЕШЕНО: API возвращал неправильную структуру данных
- **Проблема**: Frontend ожидал данные в формате `summary.callsByStatus`, API возвращал плоскую структуру
- **Решение**: Обновлены контроллеры `getManagerPersonalStats` и `getManagerCallHistory`

#### ✅ РЕШЕНО: Неправильные названия полей в SQL запросах
- **Проблема**: Использовались `call_duration` вместо `duration`
- **Решение**: Исправлены все SQL запросы в контроллерах статистики

### Планы развития
- 🔄 Добавление фильтров по датам в интерфейсе менеджера
- 🔄 Расширенная аналитика и отчеты
- 🔄 Экспорт данных в Excel/CSV
- 🔄 Уведомления о новых задачах
- 🔄 Интеграция с внешними CRM системами

---

## 📞 Поддержка

При возникновении проблем:
1. Проверьте логи сервера (`npm run dev`)
2. Убедитесь, что PostgreSQL запущен и доступен
3. Проверьте настройки подключения к базе данных
4. Убедитесь, что все миграции применены

**Автор документации**: Команда разработки CRM системы  
**Последнее обновление**: 3 ноября 2025 г.  
**Версия**: 2.0 с ролевой системой

---
*Этот документ содержит полную информацию для развертывания и настройки PostgreSQL базы данных для CRM системы управления звонками.*
- [ ] Файл `backend/.env` настроен с правильным паролем
- [ ] Подключение к базе протестировано
- [ ] Backend запускается без ошибок
- [ ] Логи показывают успешное подключение к БД

#### Тестирование функциональности
- [ ] Администратор может войти в систему (admin/admin123)
- [ ] Можно создать нового пользователя
- [ ] Можно загрузить CSV файл без ошибок
- [ ] Клиенты отображаются корректно
- [ ] Статусы звонков сохраняются
- [ ] Заметки к клиентам работают

#### Команды для быстрой проверки

```powershell
# Проверка таблиц
$env:PGPASSWORD="Qweras190!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "\dt"

# Проверка пользователя admin
$env:PGPASSWORD="Qweras190!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "SELECT username, full_name, role FROM users;"

# Проверка структуры таблицы databases
$env:PGPASSWORD="Qweras190!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "\d databases"

# Проверка структуры таблицы clients
$env:PGPASSWORD="Qweras190!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432 -d crm_calls_db -c "\d clients"
```

---

## 🎯 Заключение

Данное руководство содержит полную информацию для развертывания и настройки базы данных PostgreSQL для CRM системы. При возникновении дополнительных вопросов обращайтесь к разделу "Устранение неполадок" или официальной документации PostgreSQL.

**Важные моменты:**
- Всегда делайте резервные копии перед внесением изменений
- Используйте SSL в продакшене
- Регулярно обновляйте статистику таблиц
- Мониторьте размер и производительность базы данных

**Контакты для поддержки:**
- Документация проекта: README.md
- Быстрый старт: QUICKSTART.md
- Установка PostgreSQL: INSTALL_POSTGRESQL.md