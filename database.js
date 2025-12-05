import sqlite3 from "sqlite3";
sqlite3.verbose();

const db = new sqlite3.Database("./musicas.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS musicas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT,
      arquivo TEXT,
      data_upload TEXT
    )
  `);
});

export default db;
