export const users = [
  { id: 1, name: "Bat", email: "bat@example.com", role: "ADMIN", password: "123" },
  { id: 2, name: "Saraa", email: "saraa@example.com", role: "USER", password: "456" },
  { id: 3, name: "Bold", email: "bold@example.com", role: "USER", password: "789" },
  { id: 4, name: "Naraa", email: "naraa@example.com", role: "ADMIN", password: "000" },
];

let nextUserId = 5;

export function stripPassword(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

export function findUserById(id) {
  return users.find((user) => user.id === id);
}

export function findUserByEmail(email) {
  return users.find(
    (user) => user.email.toLowerCase() === String(email).toLowerCase()
  );
}

export function addUser(input) {
  const newUser = {
    id: nextUserId++,
    role: "USER",
    ...input,
  };
  users.push(newUser);
  return newUser;
}

export function updateUser(id, changes) {
  const user = findUserById(id);
  if (!user) return null;

  const { id: _ignoredId, ...safeChanges } = changes;
  Object.assign(user, safeChanges);
  return user;
}

export function removeUser(id) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return false;

  users.splice(index, 1);
  return true;
}