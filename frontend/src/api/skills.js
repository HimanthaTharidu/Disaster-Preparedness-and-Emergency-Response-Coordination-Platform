import { requestAuthenticated } from "./auth.js";

export async function getSkills() {
  const response = await requestAuthenticated("/skills");
  return Array.isArray(response.data.skills) ? response.data.skills : [];
}