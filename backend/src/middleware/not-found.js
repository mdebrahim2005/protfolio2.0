import { AppError } from "../lib/app-error.js";

export function notFound(req, res, next) {
  next(new AppError(404, "NOT_FOUND", "This address does not exist"));
}
