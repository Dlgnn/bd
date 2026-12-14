import { prisma } from "../db.js";

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
}

export async function getAuthors(req, res) {
  const authors = await prisma.author.findMany({
    orderBy: { id: "asc" },
  });

  res.status(200).json({
    count: authors.length,
    data: authors,
  });
}

export async function getAuthor(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const author = await prisma.author.findUnique({
    where: { id },
  });

  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }

  res.status(200).json(author);
}

export async function createAuthor(req, res) {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "name and email required" });
  }

  try {
    const newAuthor = await prisma.author.create({
      data: { name, email },
    });

    res.status(201).json(newAuthor);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Email already exists" });
    }
    throw err;
  }
}

export async function getAuthorBooks(req, res) {
  const authorId = parseId(req.params.id);
  if (authorId === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: { books: true },
  });

  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }

  res.status(200).json(author.books);
}