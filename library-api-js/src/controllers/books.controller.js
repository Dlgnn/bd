import { prisma } from "../db.js";

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
}

function parseOptionalNumber(rawValue, fieldName) {
  if (rawValue === undefined || rawValue === "") {
    return undefined;
  }
  const num = Number(rawValue);
  if (Number.isNaN(num)) {
    throw { status: 400, message: `${fieldName} тоо байх ёстой` };
  }
  return num;
}

function getPaging(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function buildWhere(query) {
  const where = {};

  const authorId = parseOptionalNumber(query.authorId, "authorId");
  if (authorId !== undefined) {
    where.authorId = authorId;
  }

  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
  }

  if (query.q) {
    where.title = {
      contains: String(query.q),
      mode: "insensitive",
    };
  }

  if (query.author) {
    where.author = {
      name: {
        contains: String(query.author),
        mode: "insensitive",
      },
    };
  }

  const minPrice = parseOptionalNumber(query.minPrice, "minPrice");
  const maxPrice = parseOptionalNumber(query.maxPrice, "maxPrice");
  const price = {};
  if (minPrice !== undefined) price.gte = minPrice;
  if (maxPrice !== undefined) price.lte = maxPrice;
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

function buildOrderBy(query) {
  const allowed = ["title", "price", "createdAt"];
  const sort = allowed.includes(query.sort) ? query.sort : "createdAt";
  const order = query.order === "asc" ? "asc" : "desc";
  return { [sort]: order };
}

export async function list(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const where = buildWhere(req.query);
  const orderBy = buildOrderBy(req.query);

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
  const { page, limit, skip } = getPaging(req.query);
  const where = buildWhere(req.query);
  const orderBy = buildOrderBy(req.query);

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