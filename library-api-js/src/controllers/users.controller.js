import {
  users,
  stripPassword,
  findUserById,
  findUserByEmail,
  addUser,
  updateUser,
  removeUser,
} from "../data/users.js";

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isNaN(id) ? null : id;
}

export function list(req, res) {
  const safeUsers = users.map(stripPassword);
  res.status(200).json({
    count: safeUsers.length,
    data: safeUsers,
  });
}

export function getOne(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const user = findUserById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(stripPassword(user));
}

export function create(req, res) {
  const { name, email, role, password } = req.body;

  if (!email) {
    return res.status(400).json({ message: "email is required" });
  }

  if (findUserByEmail(email)) {
    return res.status(409).json({ message: "email already exists" });
  }

  const created = addUser({
    name: name ?? "User",
    email,
    ...(role ? { role } : {}),
    password: password ?? "changeme",
  });

  res.status(201).json(stripPassword(created));
}

export function update(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  if (req.body.email) {
    const existing = findUserByEmail(req.body.email);
    if (existing && existing.id !== id) {
      return res.status(409).json({ message: "email already exists" });
    }
  }

  const updated = updateUser(id, req.body);
  if (!updated) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(stripPassword(updated));
}

export function remove(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "id must be a number" });
  }

  const ok = removeUser(id);
  if (!ok) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(204).send();
}