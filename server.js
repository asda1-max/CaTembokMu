const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Konfigurasi Database (Tolong sesuaikan di file .env nanti)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
};

const dbName = process.env.DB_NAME || 'notes_db';
const db = mysql.createConnection(dbConfig);

db.connect((err) => {
    if (err) {
        console.error('Error menghubungkan ke MySQL:', err);
        return;
    }
    console.log('Terhubung ke database MySQL');
    
    // Auto buat database dan tabel jika belum ada
    db.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``, (err) => {
        if (err) {
            console.error('Gagal membuat database', err);
            return;
        }
        
        db.query(`USE \`${dbName}\``, (err) => {
            if (err) {
                console.error('Gagal memilih database', err);
                return;
            }

            const createTableQuery = `
            CREATE TABLE IF NOT EXISTS notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                judul VARCHAR(255) NOT NULL,
                isi TEXT NOT NULL,
                warna_1 TEXT,
                warna_2 VARCHAR(10) DEFAULT '#000000',
                tanggal_dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`;
            db.query(createTableQuery, (err, result) => {
                if (err) console.error('Gagal membuat tabel', err);
                else {
                    // Coba alter tabel jika tipe data lama masih VARCHAR agar mendukung banyak warna (JSON)
                    db.query('ALTER TABLE notes MODIFY warna_1 TEXT', (err) => {
                        console.log('Database dan tabel siap digunakan!');
                    });
                }
            });
        });
    });
});

// Endpoint untuk Mendapatkan Semua Catatan (Read)
app.get('/api/notes', (req, res) => {
    db.query('SELECT * FROM notes ORDER BY tanggal_dibuat DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Endpoint untuk Menambahkan Catatan Baru (Create)
app.post('/api/notes', (req, res) => {
    const { judul, isi, warna_1, warna_2 } = req.body;
    db.query('INSERT INTO notes (judul, isi, warna_1, warna_2) VALUES (?, ?, ?, ?)', 
    [judul, isi, warna_1, warna_2], 
    (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId, judul, isi, warna_1, warna_2 });
    });
});

// Endpoint untuk Mengubah Catatan (Update)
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

// Endpoint untuk Menghapus Catatan (Delete)
app.delete('/api/notes/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM notes WHERE id=?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Catatan berhasil dihapus' });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
