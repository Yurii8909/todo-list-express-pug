// Етап I: Ініціалізація та Встановлення
const express = require('express');
const app = express();
const PORT = 3000;

// 2. Базове Налаштування Express
// Налаштування Pug як шаблонізатора
app.set('view engine', 'pug');
app.set('views', './views');

// ОБОВ'ЯЗКОВО підключаємо express.json() для парсингу тіла POST/PUT-запитів (JSON)
app.use(express.json());

// 3. Сховище Даних: Імітація бази даних
let nextId = 4; // Починаємо з 4, оскільки вже є 3 тестові задачі
let tasks = [
    { id: 1, title: "Купити хліб", completed: false },
    { id: 2, title: "Написати звіт", completed: true },
    { id: 3, title: "Зателефонувати другу", completed: false }
];

// Етап II: Реалізація API-маршрутів (RESTful API)
// Усі маршрути повертають відповідь у форматі JSON.

// GET /api/tasks: Read All - Повернути весь список задач.
app.get('/api/tasks', (req, res) => {
    // Повернути весь список задач
    res.json(tasks);
});

// POST /api/tasks: Create - Додати нову задачу.
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;

    // Валідація вхідних даних
    if (!title || typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ error: 'Потрібно вказати дійсний заголовок (title) для задачі.' });
    }

    const newTask = {
        id: nextId++,
        title: title.trim(),
        completed: false
    };

    tasks.push(newTask);

    // Повернути 201 (Created)
    res.status(201).json(newTask);
});

// PUT /api/tasks/:id: Update Status - Змінити статус completed на протилежний.
app.put('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const task = tasks.find(t => t.id === id);

    if (!task) {
        // Повернути 404, якщо задача не знайдена
        return res.status(404).json({ error: `Задача з ID ${id} не знайдена.` });
    }

    // Змінити статус completed на протилежний
    task.completed = !task.completed;

    // Повернути 200 (OK)
    res.status(200).json(task);
});

// DELETE /api/tasks/:id: Delete - Видалити задачу.
app.delete('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = tasks.length;

    // Фільтруємо масив, залишаючи всі задачі, окрім тієї, що має вказаний id
    tasks = tasks.filter(t => t.id !== id);

    if (tasks.length === initialLength) {
        // Якщо довжина масиву не змінилася, задача не була знайдена
        return res.status(404).json({ error: `Задача з ID ${id} не знайдена для видалення.` });
    }

    // Повернути 204 (No Content)
    res.status(204).end(); // Використовуємо .end() для 204, оскільки тіло відповіді не потрібне
});


// Етап III: Створення Візуального Інтерфейсу (UI на Pug)

// Маршрут GET /tasks: Рендеринг списку справ
app.get('/tasks', (req, res) => {
    // Рендеримо шаблон 'tasks', передаючи йому поточний масив tasks
    res.render('tasks', {
        title: 'Список Справ (To-Do List)',
        tasks: tasks.slice().sort((a, b) => {
            // Сортування: виконані (true) вниз, невиконані (false) вгору
            if (a.completed && !b.completed) return 1;
            if (!a.completed && b.completed) return -1;
            return 0;
        })
    });
});

// Додатковий маршрут: Редирект з кореневого шляху
app.get('/', (req, res) => {
    res.redirect('/tasks');
});


// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущено на порту ${PORT}`);
    console.log(`UI доступний за адресою: http://localhost:${PORT}/tasks`);
    console.log(`API доступний за адресою: http://localhost:${PORT}/api/tasks`);
});