import { requestAuthenticated } from "./auth.js";

export async function getVolunteers() {
  const response = await requestAuthenticated("/volunteers");
  return Array.isArray(response.data.volunteers)
    ? response.data.volunteers
    : [];
}