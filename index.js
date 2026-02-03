const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;
const DB_FILE = "./database.json";
const TOKEN_VALIDO = "123456";



// Middleware global
app.use((req, res, next) => {
  console.log("Middleware global: se recibió una solicitud");
  next();
});


app.use(express.json());

app.use(cors());


const readDB = () => {
  const data = fs.readFileSync(DB_FILE);
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};


//Authentication

const authMiddleware = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token || token !== TOKEN_VALIDO) {
    return res.status(401).json({ error: "Token inválido o faltante" });
  }

  next();
};


//Endopoints


// GET todos + filtro autor
app.get("/books", (req, res) => {
  const { books } = readDB();

  if (req.query.author) {
    const filtrados = books.filter(
      (b) => b.author.toLowerCase() === req.query.author.toLowerCase()
    );
    return res.json(filtrados);
  }

  res.json(books);
});


// GET por id
app.get("/books/:id", (req, res) => {
  const { books } = readDB();
  const book = books.find((b) => b.id === Number(req.params.id));

  if (!book) {
    return res.status(404).json({ error: "Libro no encontrado" });
  }

  res.json(book);
});


// POST crear libro con token
app.post("/books", authMiddleware, (req, res) => {
  const { title, author } = req.body;

  if (!title || !author) {
    return res.status(400).json({ error: "Datos incompletos" });
  }

  const db = readDB();

  const newBook = {
    id: Date.now(),
    title,
    author
  };

  db.books.push(newBook);
  writeDB(db);

  res.status(201).json(newBook);
});


// PUT actualizar
app.put("/books/:id", authMiddleware, (req, res) => {
  const db = readDB();
  const index = db.books.findIndex((b) => b.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: "Libro no encontrado" });
  }

  db.books[index] = {
    ...db.books[index],
    ...req.body
  };

  writeDB(db);

  res.json(db.books[index]);
});


// Delete
app.delete("/books/:id", authMiddleware, (req, res) => {
  const db = readDB();
  const index = db.books.findIndex((b) => b.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: "Libro no encontrado" });
  }

  const deleted = db.books.splice(index, 1);

  writeDB(db);

  res.json({ mensaje: "Libro eliminado", libro: deleted });
});


//Errores

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: "Error interno del servidor"
  });
});


app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
