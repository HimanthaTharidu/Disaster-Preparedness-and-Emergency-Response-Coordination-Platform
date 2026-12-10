import { fetchAuthenticated } from "./auth.js";

export async function getShelters() {
  const response = await fetchAuthenticated("/shelters", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session is invalid or expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You do not have permission to view shelters.");
    }

    throw new Error(`Failed to load shelters (${response.status}).`);
  }

  const data = await response.json();

  return Array.isArray(data.shelters) ? data.shelters : [];
}
