// An expected problem with a message that is safe to show to the client.
// Any other error is treated as a bug and hidden behind a general message.
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
