const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const useDbSsl = (process.env.DB_SSL || 'true').trim().toLowerCase() === 'true';

const dbConfig = {
    host: (process.env.DB_HOST || 'localhost').trim(),
    user: (process.env.DB_USER || 'root').trim(),
    password: (process.env.DB_PASSWORD || '').trim(),
    database: (process.env.DB_NAME || 'notes_db').trim(),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    connectTimeout: 10000
};

if (useDbSsl) {
    dbConfig.ssl = { rejectUnauthorized: false };
}

const db = mysql.createPool(dbConfig);

async function initDatabase() {
    try {
        await db.promise().query(`
            CREATE TABLE IF NOT EXISTS notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                judul VARCHAR(255) NOT NULL,
                isi TEXT NOT NULL,
                warna_1 TEXT,
                warna_2 VARCHAR(10) DEFAULT '#000000',
                tanggal_dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.promise().query('ALTER TABLE notes MODIFY warna_1 TEXT');
        console.log('Database dan tabel siap digunakan!');
    } catch (err) {
        console.error('Gagal inisialisasi database:', err);
    }
}

app.get('/api/notes', (req, res) => {
    db.query('SELECT * FROM notes ORDER BY tanggal_dibuat DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/notes', (req, res) => {
    const { judul, isi, warna_1, warna_2 } = req.body;
    db.query('INSERT INTO notes (judul, isi, warna_1, warna_2) VALUES (?, ?, ?, ?)', 
    [judul, isi, warna_1, warna_2], 
    (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId, judul, isi, warna_1, warna_2 });
    });
});

app.put('/api/notes/:id', (req, res) => {
    const { id } = req.params;
    const { judul, isi, warna_1, warna_2 } = req.body;
    db.query('UPDATE notes SET judul=?, isi=?, warna_1=?, warna_2=? WHERE id=?', 
    [judul, isi, warna_1, warna_2, id], 
    (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Catatan berhasil diperbarui' });
    });
});

app.delete('/api/notes/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM notes WHERE id=?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Catatan berhasil dihapus' });
    });
});

const PORT = process.env.PORT || 3000;
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
    });
});
