import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";

import { createIncident } from "../api/incidents.js";
import NewIncident from "./NewIncident.jsx";

vi.mock("../api/incidents.js", () => ({ createIncident: vi.fn() }));
// Leaflet needs a real page size, which jsdom does not have.
vi.mock("../components/LocationPicker.jsx", () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function fillAndSave() {
  render(
    <MemoryRouter initialEntries={["/incidents/new"]}>
      <Routes>
        <Route path="/incidents/new" element={<NewIncident />} />
        <Route path="/incidents/:id" element={<p>Incident page</p>} />
      </Routes>
    </MemoryRouter>
  );

  const values = {
    Title: "Road blocked",
    Hazard: "flood",
    Priority: "high",
    "People at risk": "4",
    Description: "Water on the road",
    Place: "Deniyaya",
    Latitude: "6.34",
    Longitude: "80.56",
  };

  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }

  fireEvent.click(screen.getByRole("button", { name: "Save incident" }));
}

test("saves the incident with numbers as numbers, then opens it", async () => {
  createIncident.mockResolvedValue({ id: "42" });
  fillAndSave();

  await screen.findByText("Incident page");
  expect(createIncident).toHaveBeenCalledWith({
    title: "Road blocked",
    hazard: "flood",
    priority: "high",
    peopleAtRisk: 4,
    description: "Water on the road",
    place: "Deniyaya",
    lat: 6.34,
    lng: 80.56,
  });
});

test("a failed save shows the error and keeps what was typed", async () => {
  createIncident.mockRejectedValue(new Error("Unable to connect."));
  fillAndSave();

  expect((await screen.findByRole("alert")).textContent).toBe("Unable to connect.");
  expect(screen.getByLabelText("Title").value).toBe("Road blocked");
  expect(screen.getByRole("button", { name: "Save incident" }).disabled).toBe(false);
});
