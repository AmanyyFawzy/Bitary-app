// utils.js
export const utils = {
  escapeString(str) {
    return str
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
};