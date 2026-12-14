import { requestAuthenticated } from "./auth.js";

export async function getAreas() {
  const response = await requestAuthenticated("/areas");
  return Array.isArray(response.data.areas) ? response.data.areas : [];
}