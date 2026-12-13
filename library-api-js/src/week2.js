// ДАСГАЛ 01: Object үүсгэж унших
const book = {
  id: 1,
  title: "Node.js Basics",
  author: "Bat",
  price: 45000,
  isAvailable: true,
};

console.log(book.title);      // цэгээр унших
console.log(book["title"]);   // дөрвөлжин хаалтаар унших
console.log(book.isbn);       // байхгүй field -> undefined (алдаа гарахгүй)

book.price = 50000;           // const object-ийн доторх утгыг өөрчилж болно
console.log("Шинэ үнэ:", book.price);

// ДАСГАЛ 02: Array ба map
const books = [
  { id: 1, title: "Node", price: 45000, isAvailable: true },
  { id: 2, title: "Express", price: 52000, isAvailable: true },
  { id: 3, title: "Prisma", price: 61000, isAvailable: false },
  { id: 4, title: "JavaScript", price: 48000, isAvailable: true },
];

const titles = books.map((b) => b.title);
const labels = books.map((b) => `${b.title} - ${b.price}`);

console.log("Гарчгууд:", titles);
console.log("Шошго:", labels);
console.log("Эх массив урт:", books.length); // map эх массивыг өөрчлөхгүй

// ДАСГАЛ 03: filter ба find
const cheapBooks = books.filter((b) => b.price < 50000);
const availableBooks = books.filter((b) => b.isAvailable);
const found3 = books.find((b) => b.id === 3);
const found99 = books.find((b) => b.id === 99);

console.log("50000-аас хямд:", cheapBooks);
console.log("Бэлэн ном:", availableBooks);
console.log("id=3:", found3 ?? "not found");
console.log("id=99:", found99 ?? "not found"); // find олдохгүй бол undefined буцаана

// ДАСГАЛ 04: 5 function
function sum(a, b) {
  return a + b;
}

function isExpensive(item) {
  return item.price > 50000;
}

function getTitles(list) {
  return list.map((item) => item.title);
}

function countAvailable(list) {
  return list.filter((item) => item.isAvailable).length;
}

// 5 дахийг arrow function-аар
const formatPrice = (price) => `${price}`;

console.log("sum:", sum(3, 7));
console.log("isExpensive:", isExpensive(books[2]));
console.log("getTitles:", getTitles(books));
console.log("countAvailable:", countAvailable(books));
console.log("formatPrice:", formatPrice(45000));
