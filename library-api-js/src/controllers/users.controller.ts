import type { Request, Response } from "express";
import {
  users,
  stripPassword,
  findUserById,
  findUserByEmail,
  addUser,
  updateUser,
  removeUser,
} from "../data/users.js";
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

export function list(req: Request, res: Response) {
  res.status(200).json({
    count: users.length,
    data: users.map(stripPassword),
  });
}

export function getOne(req: Request, res: Response) {
  const id = parseId(req.params.id);

  const user = findUserById(id);
  if (!user) {
    throw notFound("Хэрэглэгч");
  }

  res.status(200).json(stripPassword(user));
}

export function create(req: Request, res: Response) {
  const { name, email, password, role } = req.body as {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    role?: unknown;
  };

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    throw badRequest("name, email, password are required");
  }

  if (findUserByEmail(email.trim())) {
    throw conflict("Email already exists");
  }

  const created = addUser({
    name: name.trim(),
    email: email.trim(),
    password,
    role: typeof role === "string" ? role : "USER",
  });

  res.status(201).json(stripPassword(created));
}

export function update(req: Request, res: Response) {
  const id = parseId(req.params.id);

  const updated = updateUser(id, req.body ?? {});
  if (!updated) {
    throw notFound("Хэрэглэгч");
  }

  res.status(200).json(stripPassword(updated));
}

export function remove(req: Request, res: Response) {
  const id = parseId(req.params.id);

  const deleted = removeUser(id);
  if (!deleted) {
    throw notFound("Хэрэглэгч");
  }

  res.status(204).send();
}