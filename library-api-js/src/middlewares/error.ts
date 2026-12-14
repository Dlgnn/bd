import type { Request, Response, NextFunction } from "express";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    return next(error);
  }

  const errObj =
    typeof error === "object" && error !== null
      ? (error as { status?: number; message?: string })
      : null;

  const status = typeof errObj?.status === "number" ? errObj.status : 500;
  const message =
    typeof errObj?.message === "string"
      ? errObj.message
      : "Internal Server Error";

  res.status(status).json({ message });
}