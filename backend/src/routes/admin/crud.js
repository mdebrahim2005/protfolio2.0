import { Router } from "express";
import { AppError } from "../../lib/app-error.js";
import { sendSuccess } from "../../lib/response.js";
import { validate } from "../../middleware/validate.js";
import { idParams } from "../../schemas/common.js";

const same = (value) => value;

// List, read, create, update and delete for one table. Most admin modules need
// exactly this, so they share it instead of repeating it.
//   model    for example prisma.skill
//   schema   checks the form values
//   toCreate, toUpdate   turn checked values into Prisma data, when they differ
//   toJson   turns a database row into the response, when they differ
export function crudRouter({ model, schema, orderBy, include, toCreate = same, toUpdate = same, toJson = same }) {
  const router = Router();

  router.get("/", async (req, res) => {
    const rows = await model.findMany({ orderBy, include });
    sendSuccess(res, rows.map(toJson));
  });

  router.get("/:id", validate({ params: idParams }), async (req, res) => {
    const row = await model.findUnique({ where: req.valid.params, include });
    if (!row) throw new AppError(404, "NOT_FOUND", "The item does not exist");
    sendSuccess(res, toJson(row));
  });

  router.post("/", validate({ body: schema }), async (req, res) => {
    const row = await model.create({ data: toCreate(req.valid.body), include });
    sendSuccess(res, toJson(row), 201);
  });

  router.put("/:id", validate({ params: idParams, body: schema }), async (req, res) => {
    const row = await model.update({ where: req.valid.params, data: toUpdate(req.valid.body), include });
    sendSuccess(res, toJson(row));
  });

  router.delete("/:id", validate({ params: idParams }), async (req, res) => {
    await model.delete({ where: req.valid.params });
    sendSuccess(res, null);
  });

  return router;
}
