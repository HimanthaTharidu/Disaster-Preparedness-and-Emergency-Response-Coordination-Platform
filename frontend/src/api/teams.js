import { requestAuthenticated } from "./auth.js";

async function request(path, options = {}) {
  try {
    const response = await requestAuthenticated(path, options);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
        error.message ||
        "Unable to load teams. Please try again."
    );
  }
}

export async function getTeams() {
  const data = await request("/teams");
  return Array.isArray(data.teams) ? data.teams : [];
}

export async function createTeam(team) {
  try {
    const response = await requestAuthenticated("/teams", {
      method: "POST",
      data: team,
    });

    return response.data.team;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
        error.message ||
        "Unable to create the team."
    );
  }
}

export async function updateTeamMembers(teamId, memberIds) {
  try {
    const response = await requestAuthenticated(
      `/teams/${encodeURIComponent(teamId)}/members`,
      {
        method: "PUT",
        data: { memberIds },
      }
    );

    return response.data.team;
  } catch (error) {
    throw new Error(
      error.response?.data?.error ||
        error.message ||
        "Unable to update team members."
    );
  }
}