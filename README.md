# ◈ TaskFlow — Task Management System

Full-stack приложение: **Node.js + Express** + **React** + **SQLite**

## 👥 Team Members

| Name | Role |
|------|------|
| Member 1 | Backend Developer |
| Member 2 | Frontend Developer |
| Member 3 | QA & Testing |

---

## 🚀 Как запустить (3 шага)

### Требования
- [Node.js](https://nodejs.org) (LTS версия)
- VS Code

### Шаг 1 — Бэкенд
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```
Ты увидишь: `Server running on port 5000` ✅  
База данных `database.sqlite` создастся **автоматически**.

### Шаг 2 — Фронтенд (новый терминал)
```bash
cd frontend
npm install
npm run dev
```
Ты увидишь: `Local: http://localhost:5173` ✅

### Шаг 3 — Открой браузер
```
http://localhost:5173
```

**Логин:** `admin@example.com`  
**Пароль:** `admin123`

---

## 🔐 Роли

| Действие | Admin | Manager | User |
|----------|-------|---------|------|
| Просмотр задач | ✅ | ✅ | ✅ (свои) |
| Создание задач | ✅ | ✅ | ❌ |
| Завершить задачу | ✅ | ✅ | ✅ (свои) |
| Управление проектами | ✅ | ✅ | ❌ |
| Удаление проектов | ✅ | ❌ | ❌ |
| Admin Panel | ✅ | ❌ | ❌ |

---

## 🏗 Архитектура

```
Backend (Node.js + Express + SQLite)
└── Controller → Service → Repository → database.sqlite

Frontend (React + Vite)
└── Login → Dashboard → Projects → Tasks → AdminPanel
```

## 🗄 База данных (3 таблицы)

```
users    → id, name, email, password, role
projects → id, title, description, manager_id (FK → users)
tasks    → id, title, status, priority, due_date, project_id (FK), assignee_id (FK)
```

## 📡 API Endpoints

| Method | URL | Доступ |
|--------|-----|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET  | /api/tasks | All |
| POST | /api/tasks | Admin, Manager |
| PUT  | /api/tasks/:id | All |
| PATCH | /api/tasks/:id/complete | All |
| DELETE | /api/tasks/:id | Admin, Manager |
| GET  | /api/projects | All |
| POST | /api/projects | Admin, Manager |
| GET  | /api/users | Admin, Manager |
| PUT  | /api/users/:id | Admin |

## 🧪 Тесты

```bash
cd backend
npm test
```

## 📁 Структура файлов

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # SQLite подключение + схема
│   │   ├── controllers/          # Обработка запросов
│   │   ├── services/             # Бизнес логика
│   │   ├── repositories/         # SQL запросы
│   │   ├── middleware/auth.js     # JWT проверка
│   │   └── routes/index.js       # Все маршруты
│   ├── tests/                    # Jest тесты
│   └── database.sqlite           # БД (создаётся автоматически)
└── frontend/
    └── src/
        ├── api/                  # Axios вызовы
        ├── components/           # Layout, Modal
        ├── context/              # AuthContext
        └── pages/                # Dashboard, Projects, Tasks, Admin
```
