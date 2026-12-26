// Every response has one of two shapes:
//   { success: true, data }
//   { success: false, error: { code, message, details? } }
export function sendSuccess(res, data, status = 200) {
  res.status(status).json({ success: true, data });
}

export function sendError(res, { status, code, message, details }) {
  res.status(status).json({ success: false, error: { code, message, details } });
}
