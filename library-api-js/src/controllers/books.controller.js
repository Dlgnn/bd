import { prisma } from "../db.js";

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
}

export async function list(req, res) {
  const { q, authorId } = req.query;

  const books = await prisma.book.findMany({
    where: {
      ...(q
        ? {
            title: {
              contains: String(q),
              mode: "insensitive",
            },
          }
        : {}),
      ...(authorId !== undefined ? { authorId: Number(authorId) } : {}),
    },
    include: { author: true },
    orderBy: { id: "asc" },
  });

  res.status(200).json({
    count: books.length,
    data: books,
  });
}

export async function getOne(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true },
  });

  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  res.status(200).json(book);
}

export async function create(req, res) {
  const { title, price, isAvailable, authorId } = req.body;

  if (!title || typeof price !== "number" || typeof authorId !== "number") {
    return res
      .status(400)
      .json({ message: "title, numeric price, and numeric authorId required" });
  }

  try {
    const newBook = await prisma.book.create({
      data: {
        title,
        price,
        authorId,
        ...(isAvailable !== undefined ? { isAvailable } : {}),
      },
      include: { author: true },
    });

    res.status(201).json(newBook);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}

export async function search(req, res) {
  const { q } = req.query;

  const books = await prisma.book.findMany({
    where: q
      ? {
          title: {
            contains: String(q),
            mode: "insensitive",
          },
        }
      : undefined,
    include: { author: true },
    orderBy: { id: "asc" },
  });

  res.status(200).json({
    count: books.length,
    data: books,
  });
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const { title, price, isAvailable, authorId } = req.body;

  if (price !== undefined && typeof price !== "number") {
    return res.status(400).json({ message: "price must be a number" });
  }

  const data = {
    ...(title !== undefined ? { title } : {}),
    ...(price !== undefined ? { price } : {}),
    ...(isAvailable !== undefined ? { isAvailable } : {}),
    ...(authorId !== undefined ? { authorId } : {}),
  };

  try {
    const updated = await prisma.book.update({
      where: { id },
      data,
      include: { author: true },
    });

    res.status(200).json(updated);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    res.status(404).json({ message: "Book not found" });
  }
}

export async function remove(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  try {
    await prisma.book.delete({
      where: { id },
    });

    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Book not found" });
  }
}