import type { Role } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      valid?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
      user?: {
        id: number;
        role: Role;
      };
    }
  }
}

export {};