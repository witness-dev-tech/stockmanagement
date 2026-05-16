const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'SIMS'
});

module.exports = db.promise(); // Using promise-based for cleaner async/await