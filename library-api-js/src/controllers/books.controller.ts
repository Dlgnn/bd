import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { notFound } from "../errors.js";
import type {
  BookIdParams,
  CreateBook,
  ListBookQuery,
  UpdateBook,
} from "../schemas/book.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";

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
  const query = getValid<ListBookQuery>(req, "query");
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

  res.status(200).json(toPage(books, total, page, limit));
}

export async function getOne(req: Request, res: Response) {
  const { id } = getValid<BookIdParams>(req, "params");

  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true },
  });

  if (!book) {
    throw notFound("Ном");
  }

  res.status(200).json(book);
}

export async function create(req: Request, res: Response) {
  const body = getValid<CreateBook>(req, "body");

  const newBook = await prisma.book.create({
    data: body,
    include: { author: true },
  });

  res.status(201).json(newBook);
}

export async function search(req: Request, res: Response) {
  return list(req, res);
}

export async function update(req: Request, res: Response) {
  const { id } = getValid<BookIdParams>(req, "params");
  const body = getValid<UpdateBook>(req, "body");

  const updated = await prisma.book.update({
    where: { id },
    data: body,
    include: { author: true },
  });

  res.status(200).json(updated);
}

export async function remove(req: Request, res: Response) {
  const { id } = getValid<BookIdParams>(req, "params");

  await prisma.book.delete({
    where: { id },
  });

  res.status(204).send();
}