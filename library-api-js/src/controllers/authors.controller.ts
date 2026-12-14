import type { Request, Response } from "express";
import { prisma } from "../db.js";
import { badRequest, conflict, notFound } from "../errors.js";

function parseId(rawId: string | string[] | undefined): number {
  if (Array.isArray(rawId)) {
    throw badRequest("id must be a number", "id");
  }
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw badRequest("id must be a number", "id");
  }
  return id;
}

export async function getAuthors(req: Request, res: Response) {
  const authors = await prisma.author.findMany({
    orderBy: { id: "asc" },
  });

  res.status(200).json({
    count: authors.length,
    data: authors,
  });
}

export async function getAuthor(req: Request, res: Response) {
  const id = parseId(req.params.id);

  const author = await prisma.author.findUnique({
    where: { id },
  });

  if (!author) {
    throw notFound("Зохиолч");
  }

  res.status(200).json(author);
}

export async function createAuthor(req: Request, res: Response) {
  const { name, email } = req.body as { name?: unknown; email?: unknown };

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    throw badRequest("name and email required");
  }

  try {
    const newAuthor = await prisma.author.create({
      data: { name: name.trim(), email: email.trim() },
    });

    res.status(201).json(newAuthor);
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "P2002"
    ) {
      throw conflict("Email already exists");
    }
    throw err;
  }
}

export async function getAuthorBooks(req: Request, res: Response) {
  const authorId = parseId(req.params.id);

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: { books: true },
  });

  if (!author) {
    throw notFound("Зохиолч");
  }

  res.status(200).json(author.books);
}