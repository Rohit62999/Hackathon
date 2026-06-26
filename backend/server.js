const express = require('express');
const session = require('express-session');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(session({
    secret: 'my_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false }
}));

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const fileData = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(fileData);

        const foundUser = db.users.find(u => u.username === username && u.password === password);

        if (!foundUser) {
            return res.status(401).json({ message: "Wrong username or password!" });
        }

        req.session.user = {
            username: foundUser.username,
            clearance: foundUser.clearance
        };

        return res.status(200).json(req.session.user);
    } catch (error) {
        return res.status(500).json({ message: "Could not read database file." });
    }
});

app.get('/api/auth/me', (req, res) => {
    if (req.session.user) {
        return res.status(200).json(req.session.user);
    }
    return res.status(401).json({ message: "Not logged in yet." });
});

app.post('/api/auth/logout', (req, res) => {
    req.session.destroy();
    res.clearCookie('connect.sid');
    return res.status(200).json({ message: "Logged out successfully." });
});

app.get('/api/nexus/tasks', async (req, res) => {
    try {
        const fileData = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(fileData);

        const now = Date.now();
        const activeTasks = db.tasks.filter(t => t.expirationTimestamp > now);

        db.tasks = activeTasks;
        await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

        return res.status(200).json(activeTasks);
    } catch (error) {
        return res.status(500).json({ message: "Could not fetch tasks." });
    }
});

app.post('/api/nexus/tasks', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: "Please log in first!" });
        }

        const { description, clearanceRequired } = req.body;

        if (req.session.user.clearance !== 'LEVEL 3' && clearanceRequired === 'LEVEL 3') {
            return res.status(403).json({ message: "Your rank is too low to make a high-level task!" });
        }

        const fileData = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(fileData);

        const newTask = {
            id: "task_" + Date.now(),
            description: description,
            clearanceRequired: clearanceRequired,
            expirationTimestamp: Date.now() + (10 * 60 * 1000)
        };

        db.tasks.push(newTask);
        await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

        return res.status(201).json(newTask);
    } catch (error) {
        return res.status(500).json({ message: "Could not save task." });
    }
});

app.delete('/api/nexus/tasks/:id', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: "Please log in first!" });
        }

        const taskId = req.params.id;

        const fileData = await fs.readFile(DB_PATH, 'utf8');
        const db = JSON.parse(fileData);

        const targetTask = db.tasks.find(t => t.id === taskId);

        if (!targetTask) {
            return res.status(404).json({ message: "Task not found!" });
        }

        if (targetTask.clearanceRequired === 'LEVEL 3' && req.session.user.clearance !== 'LEVEL 3') {
            return res.status(403).json({ message: "Your rank is too low to delete this task!" });
        }

        db.tasks = db.tasks.filter(t => t.id !== taskId);
        await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

        return res.status(200).json({ message: "Task deleted successfully." });
    } catch (error) {
        return res.status(500).json({ message: "Could not delete task." });
    }
});

app.listen(5000, () => {
    console.log("Server running perfectly on http://localhost:5000");
});