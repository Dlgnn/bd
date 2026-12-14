import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { JWT_SECRET } from "../config.js";
import { notFound, unauthorized } from "../errors.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.js";
import { getValid } from "../utils/valid.js";

export async function register(req: Request, res: Response) {
  const { email, name, password } = getValid<RegisterInput>(req);
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, name, passwordHash },
  });

  res.status(201).json({
    id: user.id,
    email: user.email,
    name: user.name,
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = getValid<LoginInput>(req);

  const user = await prisma.user.findUnique({
    where: { email },
  });

  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) {
    throw unauthorized("Имэйл эсвэл нууц үг буруу");
  }

  const token = jwt.sign(
    { sub: String(user.id), role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
}

export async function me(req: Request, res: Response) {
  if (!req.user) {
    throw unauthorized();
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!user) {
    throw notFound("Хэрэглэгч");
  }

  res.json(user);
}