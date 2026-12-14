import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import type {
  BookIdParams,
  CreateBook,
  ListBookQuery,
  UpdateBook,
} from "../schemas/book.js";

function getPaging(query: ListBookQuery) {
  const page = query.page;
  const limit = query.limit;
  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function buildWhere(query: ListBookQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};

  if (query.authorId !== undefined) {
    where.authorId = query.authorId;
  }

  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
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

  const price: Prisma.IntFilter = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

function buildOrderBy(query: ListBookQuery): Prisma.BookOrderByWithRelationInput {
  return { [query.sort]: query.order };
}

export async function list(req: Request, res: Response) {
  const query = req.valid!.query as ListBookQuery;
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

export async function getOne(req: Request, res: Response) {
  const { id } = req.valid!.params as BookIdParams;

  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true },
  });

  if (!book) {
    res.status(404).json({ message: "Book not found" });
    return;
  }

  res.status(200).json(book);
}

export async function create(req: Request, res: Response) {
  const body = req.valid!.body as CreateBook;

  try {
    const newBook = await prisma.book.create({
      data: body,
      include: { author: true },
    });

    res.status(201).json(newBook);
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "P2003"
    ) {
      res.status(400).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    throw err;
  }
}

export async function search(req: Request, res: Response) {
  return list(req, res);
}

export async function update(req: Request, res: Response) {
  const { id } = req.valid!.params as BookIdParams;
  const body = req.valid!.body as UpdateBook;

  try {
    const updated = await prisma.book.update({
      where: { id },
      data: body,
      include: { author: true },
    });

    res.status(200).json(updated);
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "P2003"
    ) {
      res.status(400).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    res.status(404).json({ message: "Book not found" });
  }
}

export async function remove(req: Request, res: Response) {
  const { id } = req.valid!.params as BookIdParams;

  try {
    await prisma.book.delete({
      where: { id },
    });

    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Book not found" });
  }
}