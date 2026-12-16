import axios from "axios";
import { requestAuthenticated } from "./auth.js";

export async function getShelters() {
  let response;

  try {
    response = await requestAuthenticated("/shelters", { method: "GET" });
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    const status = error.response?.status;

    if (status === 401) {
      throw new Error("Your session is invalid or expired. Please log in again.");
    }

    if (status === 403) {
      throw new Error("You do not have permission to view shelters.");
    }

    if (status) {
      throw new Error(`Failed to load shelters (${status}).`);
    }

    throw new Error("Unable to connect. Please try again.");
  }

  return Array.isArray(response.data.shelters) ? response.data.shelters : [];
}
