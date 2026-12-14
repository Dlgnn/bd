import { prisma } from "../db.js";

function getPaging(query) {
  const { page, limit } = query;
  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function buildWhere(query) {
  const where = {};

  if (query.authorId !== undefined) {
    where.authorId = query.authorId;
  }

  if (query.available !== undefined) {
    where.isAvailable =
      typeof query.available === "boolean"
        ? query.available
        : query.available === "true";
  }

  if (query.q) {
    where.title = {
      contains: query.q,
      mode: "insensitive",
    };
  }

  if (query.author) {
    where.author = {
      name: {
        contains: query.author,
        mode: "insensitive",
      },
    };
  }

  const price = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

function buildOrderBy(query) {
  return { [query.sort]: query.order };
}

export async function list(req, res) {
  const query = req.valid.query;
  const { page, limit, skip } = getPaging(query);
  const where = buildWhere(query);
  const orderBy = buildOrderBy(query);

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { author: true },
    }),
    prisma.book.count({ where }),
  ]);

  const pages = Math.ceil(total / limit);

  res.status(200).json({
    data: books,
    meta: { page, limit, total, pages },
  });
}

export async function getOne(req, res) {
  const { id } = req.valid.params;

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
  try {
    const newBook = await prisma.book.create({
      data: req.valid.body,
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
  return list(req, res);
}

export async function update(req, res) {
  const { id } = req.valid.params;

  try {
    const updated = await prisma.book.update({
      where: { id },
      data: req.valid.body,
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
  const { id } = req.valid.params;

  try {
    await prisma.book.delete({
      where: { id },
    });

    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Book not found" });
  }
}