import "dotenv/config";
import express from "express";
import booksRouter from "./routes/books.router.js";
import { logger } from "./middlewares/logger.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

// 1. Body parser болон logger middleware
app.use(express.json());
app.use(logger);

// 2. Router холбох (/books префикс)
app.use("/books", booksRouter);

// 3. 404 болон Global Error Handler (Үргэлж хамгийн доор байх ёстой)
app.use(notFound);
app.use(errorHandler);


app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});