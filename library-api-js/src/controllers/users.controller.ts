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

function parseId(rawId: string | string[] | undefined): number | null {
  if (Array.isArray(rawId)) return null;
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
}

export function list(req: Request, res: Response) {
  res.status(200).json({
    count: users.length,
    data: users.map(stripPassword),
  });
}

export function getOne(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "id must be a number" });
    return;
  }

  const user = findUserById(id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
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
    res.status(400).json({ message: "name, email, password are required" });
    return;
  }

  if (findUserByEmail(email.trim())) {
    res.status(409).json({ message: "Email already exists" });
    return;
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
  if (id === null) {
    res.status(400).json({ message: "id must be a number" });
    return;
  }

  const updated = updateUser(id, req.body ?? {});
  if (!updated) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.status(200).json(stripPassword(updated));
}

export function remove(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "id must be a number" });
    return;
  }

  const deleted = removeUser(id);
  if (!deleted) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.status(204).send();
}