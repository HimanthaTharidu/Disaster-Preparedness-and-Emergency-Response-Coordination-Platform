import axios from "axios";
import { requestAuthenticated } from "./auth.js";

export async function getTasks() {
  try {
    const response = await requestAuthenticated("/tasks", {
      method: "GET",
    });

    return Array.isArray(response.data?.data) ? response.data.data : [];
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    const status = error.response?.status;

    if (status === 401) {
      throw new Error("Your session expired. Please sign in again.");
    }

    if (status === 403) {
      throw new Error("You don’t have permission to view tasks.");
    }

    if (status) {
      throw new Error(`Could not load tasks (request failed: ${status}).`);
    }

    throw new Error("Could not connect to the server")
  }
}

export async function getTaskCreationOptions() {
  const [areasResponse, teamsResponse] = await Promise.all([
    requestAuthenticated("/areas", { method: "GET" }),
    requestAuthenticated("/teams", { method: "GET" }),
  ]);

  return {
    areas: areasResponse.data.areas ?? [],
    teams: teamsResponse.data.teams ?? [],
  };
}

export async function createTask(task) {
  const response = await requestAuthenticated("/tasks", {
    method: "POST",
    data: task,
  });

  return response.data.data;
}

export async function updateTaskStatus(taskId, status) {
  const response = await requestAuthenticated(
    `/tasks/${encodeURIComponent(taskId)}/status`,
    {
      method: "PATCH",
      data: { status },
    }
  );

  return response.data.data;
}

export async function getTaskById(taskId) {
  const response = await requestAuthenticated(
    `/tasks/${encodeURIComponent(taskId)}`,
    { method: "GET" }
  );

  return response.data.data;
}

export async function replaceTaskTeams(taskId, teamIds) {
  try {
    const response = await requestAuthenticated(
      `/tasks/${encodeURIComponent(taskId)}/teams`,
      {
        method: "PUT",
        data: { teamIds },
      }
    );

    return response.data.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
        error.message ||
        "Unable to assign the team."
    );
  }
}