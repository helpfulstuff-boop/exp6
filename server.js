const express = require('express');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const SECRET = "mysecret";

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

// read database
function getUsers() {
    const data = fs.readFileSync('database.json');
    return JSON.parse(data);
}

// write database
function saveUsers(users) {
    fs.writeFileSync('database.json', JSON.stringify(users));
}

// REGISTER
app.post('/register', (req, res) => {
    const { username, password } = req.body;

    let users = getUsers();
    users.push({ username, password });
    saveUsers(users);

    res.redirect('/login.html');
});

// LOGIN
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        const token = jwt.sign({ username }, SECRET, { expiresIn: '1h' });
        res.redirect('/profile.html?token=' + token);
    } else {
        res.send('Invalid login');
    }
});

// MIDDLEWARE
function verifyToken(req, res, next) {
    const token = req.query.token;

    if (!token) return res.send('No token');

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch {
        res.send('Invalid token');
    }
}

// PROTECTED ROUTE
app.get('/profile', verifyToken, (req, res) => {
    res.send("Welcome " + req.user.username);
});

app.listen(3000, () => console.log("Server running"));