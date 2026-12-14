export const books = [
  { id: 1, title: "Node", price: 45000, isAvailable: true },
  { id: 2, title: "Express", price: 52000, isAvailable: true },
  { id: 3, title: "Prisma", price: 61000, isAvailable: false },
];

export type Book = (typeof books)[number];
export type CreateBookInput = Omit<Book, "id" | "isAvailable"> & {
  isAvailable?: boolean;
};

let nextId = 4;

export function findBookById(id: number): Book | undefined {
  return books.find((book) => book.id === id);
}

export function searchByTitle(keyword: string): Book[] {
  return books.filter((book) =>
    book.title.toLowerCase().includes(String(keyword).toLowerCase())
  );
}

export function addBook(input: CreateBookInput): Book {
  const book: Book = {
    id: nextId++,
    isAvailable: true,
    ...input,
  };
  books.push(book);
  return book;
}

export function updateBook(
  id: number,
  changes: Partial<Omit<Book, "id">> & { id?: unknown }
): Book | null {
  const book = findBookById(id);
  if (!book) return null;

  const { id: _id, ...safeChanges } = changes;
  void _id;
  Object.assign(book, safeChanges);
  return book;
}

export function removeBook(id: number): boolean {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) return false;

  books.splice(index, 1);
  return true;
}