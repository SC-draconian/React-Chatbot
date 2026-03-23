export function createAssistantError(message, status) {
  const error = new Error(message);

  if (status !== undefined) {
    error.status = status;
  }

  return error;
}
