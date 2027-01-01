// Used when a request fails, to show the user a readable message.
// Your backend always sends { message: "..." }, so we read that.
export function getErrorMessage(err) {
  // No response at all = the backend is off or unreachable
  if (!err.response) {
    return 'Cannot reach the server. Is the backend running?';
  }
  return err.response.data?.message || 'Something went wrong';
}

// For validation errors, the backend sends { errors: { email: "Please enter a valid email" } }.
// This returns that object so a form can show each message under its own field.
export function getFieldErrors(err) {
  return err.response?.data?.errors || {};
}
