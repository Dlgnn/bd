export const users = [
  { id: 1, name: "Bat", email: "bat@example.com", role: "ADMIN", password: "123" },
  { id: 2, name: "Saraa", email: "saraa@example.com", role: "USER", password: "456" },
  { id: 3, name: "Bold", email: "bold@example.com", role: "USER", password: "789" },
  { id: 4, name: "Naraa", email: "naraa@example.com", role: "ADMIN", password: "000" },
];

export type User = (typeof users)[number];
export type SafeUser = Omit<User, "password">;
export type CreateUserInput = Omit<User, "id" | "role"> & {
  role?: User["role"];
};

let nextUserId = 5;

export function stripPassword(user: User | undefined | null): SafeUser | null {
  if (!user) return null;
  const { password, ...safeUser } = user;
  void password;
  return safeUser;
}

export function findUserById(id: number): User | undefined {
  return users.find((user) => user.id === id);
}

export function findUserByEmail(email: string): User | undefined {
  return users.find(
    (user) => user.email.toLowerCase() === String(email).toLowerCase()
  );
}

export function addUser(input: CreateUserInput): User {
  const newUser: User = {
    id: nextUserId++,
    role: "USER",
    ...input,
  };
  users.push(newUser);
  return newUser;
}

export function updateUser(
  id: number,
  changes: Partial<Omit<User, "id">> & { id?: unknown }
): User | null {
  const user = findUserById(id);
  if (!user) return null;

  const { id: _ignoredId, ...safeChanges } = changes;
  void _ignoredId;
  Object.assign(user, safeChanges);
  return user;
}

export function removeUser(id: number): boolean {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return false;

  users.splice(index, 1);
  return true;
}