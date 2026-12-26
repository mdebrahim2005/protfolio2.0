// Calls the Express API from the browser, through /api on this site.

export class ApiError extends Error {
  constructor(message, { status, fields = {} } = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // messages per form field: { email: "Enter a valid email address" }
  }
}

// Long enough for a 4 MB image on a slow connection, in milliseconds.
const TIMEOUT = 60_000;

// "body.0.text" belongs to the form field "body".
function messagesByField(details = []) {
  return Object.fromEntries(details.toReversed().map(({ field, message }) => [field.split(".")[0], message]));
}

export async function api(method, path, body) {
  const isFile = body instanceof File;
  let response;
  let result;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": isFile ? body.type : "application/json" },
      body: body === undefined || isFile ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    result = await response.json();
  } catch {
    throw new ApiError("The server did not answer. Check your connection and try again.");
  }

  if (result.success) return result.data;
  throw new ApiError(result.error?.message ?? "Something went wrong. Please try again.", {
    status: response.status,
    fields: messagesByField(result.error?.details),
  });
}
