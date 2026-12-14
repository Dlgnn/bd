import "dotenv/config";
import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";
import authRouter from "./routes/auth.js";
import booksRouter from "./routes/books.router.js";
import authorsRouter from "./routes/authors.router.js";
import { logger } from "./middlewares/logger.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();
const PORT = process.env.PORT ?? 3000;

const spec = YAML.parse(fs.readFileSync("./openapi.yaml", "utf8"));

app.use(express.json());
app.use(logger);

app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));
app.use("/auth", authRouter);
app.use("/books", booksRouter);
app.use("/authors", authorsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});