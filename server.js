import express from "express";
import fileUpload from "express-fileupload";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import db from "./database.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());

// serve public folder and uploads
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// Admin login (simple, password from .env)
app.post("/login", (req, res) => {
  const { password } = req.body;
  if (password === process.env.ADMIN_PASSWORD) return res.json({ success: true });
  return res.json({ success: false });
});

// Upload endpoint
app.post("/upload", (req, res) => {
  if (!req.files || !req.files.musica) {
    return res.status(400).json({ success: false, message: "Nenhum arquivo enviado." });
  }
  const musica = req.files.musica;
  const titulo = req.body.titulo || musica.name.split(".")[0];
  const safeName = Date.now() + "-" + musica.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const caminho = path.join("uploads", safeName);

  musica.mv(caminho, (err) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    db.run(
      `INSERT INTO musicas (titulo, arquivo, data_upload) VALUES (?, ?, datetime('now'))`,
      [titulo, safeName],
      function (err) {
        if (err) return res.status(500).json({ success: false, message: err.message });
        return res.json({ success: true, id: this.lastID, filename: safeName, titulo });
      }
    );
  });
});

// List songs
app.get("/api/musicas", (req, res) => {
  db.all("SELECT * FROM musicas ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json([]);
    res.json(rows);
  });
});

// Delete song (admin)
app.delete("/api/delete/:id", (req, res) => {
  const id = req.params.id;
  db.get("SELECT arquivo FROM musicas WHERE id = ?", [id], (err, musica) => {
    if (err) return res.status(500).json({ success: false });
    if (!musica) return res.status(404).json({ success: false, message: "Não encontrada" });

    db.run("DELETE FROM musicas WHERE id = ?", [id], (err) => {
      if (err) return res.status(500).json({ success: false });
      try { fs.unlinkSync(path.join("uploads", musica.arquivo)); } catch(e){}
      return res.json({ success: true });
    });
  });
});

// Download route
app.get("/download/:id", (req, res) => {
  const id = req.params.id;
  db.get("SELECT arquivo, titulo FROM musicas WHERE id = ?", [id], (err, musica) => {
    if (err) return res.status(500).send("Erro");
    if (!musica) return res.status(404).send("Música não encontrada.");
    const filePath = path.resolve("uploads", musica.arquivo);
    const ext = path.extname(musica.arquivo);
    const filename = musica.titulo ? musica.titulo + ext : musica.arquivo;
    return res.download(filePath, filename);
  });
});

// serve index/admin pages
app.get("/", (req, res) => res.sendFile(path.resolve("public/index.html")));
app.get("/admin", (req, res) => res.sendFile(path.resolve("public/admin.html")));

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
