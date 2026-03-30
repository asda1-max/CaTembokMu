const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config({ override: true });

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const dbHost = (process.env.DB_HOST || 'localhost').trim();
const dbPort = Number(process.env.DB_PORT || 3306);
const dbUser = (process.env.DB_USER || 'root').trim();
const dbPassword = (process.env.DB_PASSWORD || '').trim();
const dbName = (process.env.DB_NAME || 'notes_db').trim();
const isLocalDb = ['localhost', '127.0.0.1'].includes(dbHost);
const useDbSsl = isLocalDb
    ? false
    : (process.env.DB_SSL ? process.env.DB_SSL.trim().toLowerCase() === 'true' : true);

const dbConfig = {
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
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

const notesTableDDL = `
    CREATE TABLE IF NOT EXISTS notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        judul VARCHAR(255) NOT NULL,
        isi TEXT NOT NULL,
        warna_1 TEXT,
        warna_2 VARCHAR(10) DEFAULT '#000000',
        tanggal_dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

async function ensureDatabaseExists() {
    const adminConfig = {
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: dbPassword,
        connectTimeout: 10000
    };

    if (useDbSsl) {
        adminConfig.ssl = { rejectUnauthorized: false };
    }

    const adminConn = mysql.createConnection(adminConfig);
    await adminConn.promise().query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await adminConn.promise().end();
}

async function initDatabase() {
    try {
        await ensureDatabaseExists();

        await db.promise().query(notesTableDDL);

        try {
            await db.promise().query('SELECT 1 FROM notes LIMIT 1');
        } catch (tableErr) {
            if (tableErr && tableErr.errno === 1932) {
                console.warn('Tabel notes terdeteksi rusak/stale. Rebuild tabel...');
                await db.promise().query('DROP TABLE IF EXISTS notes');
                await db.promise().query(notesTableDDL);
            } else {
                throw tableErr;
            }
        }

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
