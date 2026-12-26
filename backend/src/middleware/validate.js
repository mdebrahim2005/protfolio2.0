import { AppError } from "../lib/app-error.js";

// Usage: router.post("/", validate({ body: schema }), handler)
// The handler reads the checked values from req.valid, never from req.body.
export function validate(schemas) {
  return (req, res, next) => {
    const valid = {};
    const details = [];

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source]);
      if (result.success) {
        valid[source] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ in: source, field: issue.path.join("."), message: issue.message });
        }
      }
    }

    if (details.length > 0) {
      return next(new AppError(400, "VALIDATION_ERROR", "Some values are not valid", details));
    }
    req.valid = valid;
    next();
  };
}
