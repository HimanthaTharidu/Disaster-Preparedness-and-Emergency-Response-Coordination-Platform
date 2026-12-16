import axios from "axios";
import { requestAuthenticated } from "./auth.js";

async function request(path, options = { method: "GET" }) {
  try {
    const response = await requestAuthenticated(path, options);
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    const status = error.response?.status;

    if (status === 400) {
      throw new Error("Some details are not valid. Check the form and try again.");
    }

    if (status === 401) {
      throw new Error("Your session is invalid or expired. Please log in again.");
    }

    if (status === 403) {
      throw new Error("You do not have permission to view or add incidents.");
    }

    if (status === 404) {
      throw new Error("Incident not found.");
    }

    if (status) {
      throw new Error(`Request failed (${status}).`);
    }

    throw new Error("Unable to connect. Please try again.");
  }
}

export async function getIncidents(filters = {}) {
  const params = new URLSearchParams();

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.priority) {
    params.set("priority", filters.priority);
  }

  const query = params.toString();
  const data = await request(`/incidents${query ? `?${query}` : ""}`);

  return Array.isArray(data.incidents) ? data.incidents : [];
}

export async function createIncident(incident) {
  const data = await request("/incidents", {
    method: "POST",
    data: incident,
  });

  return data.incident;
}

export async function getIncident(id) {
  if (!id) {
    throw new Error("Incident ID is required.");
  }

  const data = await request(`/incidents/${encodeURIComponent(id)}`);

  if (!data.incident) {
    throw new Error("Incident details could not be found.");
  }

  return data.incident;
}