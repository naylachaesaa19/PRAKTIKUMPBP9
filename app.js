const express = require("express");
const db = require("./db");
const app = express();

app.use(express.json());

function validateBuku(data) {
    if (!data.judul || !data.penulis || !data.tahun) {
        return "Semua field (judul, penulis, tahun) wajib diisi";
    }
    if (isNaN(data.tahun)) {
        return "Tahun harus berupa angka";
    }
    return null;
}

// GET SEMUA BUKU
app.get("/buku", (req, res) => {
    db.query("SELECT * FROM buku", (err, result) => {
        if (err) return res.status(500).json({ message: "Query Error" });
        res.json(result);
    });
});

// GET BUKU BY ID
app.get("/buku/:id", (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM buku WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ message: "Query Error" });
        if (result.length === 0) return res.status(404).json({ message: "Buku tidak ditemukan" });
        res.json(result[0]);
    });
});

// CREATE BUKU (POST)
app.post("/buku", (req, res) => {
    const valid = validateBuku(req.body);
    if (valid) return res.status(400).json({ message: valid });

    const { judul, penulis, tahun } = req.body;

    db.query(
        "INSERT INTO buku (judul, penulis, tahun) VALUES (?, ?, ?)",
        [judul, penulis, tahun],
        (err, result) => {
            if (err) return res.status(500).json({ message: "Insert Error" });

            res.json({
                message: "Buku berhasil ditambahkan",
                insertedId: result.insertId
            });
        }
    );
});

// UPDATE BUKU
app.put("/buku/:id", (req, res) => {
    const id = req.params.id;
    const valid = validateBuku(req.body);
    if (valid) return res.status(400).json({ message: valid });

    const { judul, penulis, tahun } = req.body;

    db.query(
        "UPDATE buku SET judul = ?, penulis = ?, tahun = ? WHERE id = ?",
        [judul, penulis, tahun, id],
        (err, result) => {
            if (err) return res.status(500).json({ message: "Update Error" });
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Buku tidak ditemukan" });
            }

            res.json({ message: "Buku berhasil diperbarui" });
        }
    );
});

// DELETE BUKU
app.delete("/buku/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM buku WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ message: "Delete Error" });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Buku tidak ditemukan" });
        }

        res.json({ message: "Buku berhasil dihapus" });
    });
});

app.listen(3000, () => {
    console.log("Server berjalan di port 3000");
});