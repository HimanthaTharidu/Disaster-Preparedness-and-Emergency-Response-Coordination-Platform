import { requestAuthenticated } from "./auth.js";

async function get(path) {
  const response = await requestAuthenticated(path);
  return response.data;
}

export async function getResourceDashboard() {
  const [inventoryData, depotData, requestData, movementsData] =
    await Promise.all([
      get("/inventory"),
      get("/depots"),
      get("/resource-requests"),
      get("/stock-movements"),
    ]);

  return {
    inventory: inventoryData.inventory ?? [],
    depots: depotData.depots ?? [],
    requests: requestData.requests ?? [],
    movements: Array.isArray(movementsData) ? movementsData : [],
  };
}