import type { Request, Response } from "express";
import { prisma } from "../db.js";

function parseId(rawId: string | string[] | undefined): number | null {
  if (Array.isArray(rawId)) return null;
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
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
  if (id === null) {
    res.status(400).json({ message: "id must be a number" });
    return;
  }

  const author = await prisma.author.findUnique({
    where: { id },
  });

  if (!author) {
    res.status(404).json({ message: "Зохиолч олдсонгүй" });
    return;
  }

  res.status(200).json(author);
}

export async function createAuthor(req: Request, res: Response) {
  const { name, email } = req.body as { name?: unknown; email?: unknown };

  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim()) {
    res.status(400).json({ message: "name and email required" });
    return;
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
      res.status(409).json({ message: "Email already exists" });
      return;
    }
    throw err;
  }
}

export async function getAuthorBooks(req: Request, res: Response) {
  const authorId = parseId(req.params.id);
  if (authorId === null) {
    res.status(400).json({ message: "id must be a number" });
    return;
  }

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: { books: true },
  });

  if (!author) {
    res.status(404).json({ message: "Зохиолч олдсонгүй" });
    return;
  }

  res.status(200).json(author.books);
}