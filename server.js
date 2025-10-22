const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const BOOKS_FILE = path.join(__dirname, "books.json");

function readBooks() {
  try {
    const data = fs.readFileSync(BOOKS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading books file:", err);
    return [];
  }
}


function writeBooks(books) {
  try {
    fs.writeFileSync(BOOKS_FILE, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing books file:", err);
  }
}


app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});


app.get("/books/available", (req, res) => {
  const books = readBooks().filter((b) => b.available);
  res.json(books);
});


app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || available === undefined)
    return res.status(400).json({ error: "Missing required fields" });

  const books = readBooks();
  const newId = books.length ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});


app.put("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;
  const books = readBooks();

  const bookIndex = books.findIndex((b) => b.id === id);
  if (bookIndex === -1)
    return res.status(404).json({ error: "Book not found" });

  const updatedBook = { ...books[bookIndex], title, author, available };
  books[bookIndex] = updatedBook;

  writeBooks(books);
  res.json(updatedBook);
});


app.delete("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();

  const bookIndex = books.findIndex((b) => b.id === id);
  if (bookIndex === -1)
    return res.status(404).json({ error: "Book not found" });

  const deletedBook = books.splice(bookIndex, 1);
  writeBooks(books);

  res.json({ message: "Book deleted successfully", book: deletedBook[0] });
});


const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
