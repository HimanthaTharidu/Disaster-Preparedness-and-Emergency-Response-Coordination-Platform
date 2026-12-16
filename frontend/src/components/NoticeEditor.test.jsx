import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { createNotice, submitNotice, updateNotice } from "../api/notices.js";
import NoticeEditor from "./NoticeEditor.jsx";

vi.mock("../api/notices.js", async (importOriginal) => ({
  ...(await importOriginal()),
  createNotice: vi.fn(),
  updateNotice: vi.fn(),
  submitNotice: vi.fn(),
}));

const text = { title: "Flood", body: "Move to higher ground." };
const draft = {
  id: "7",
  hazard: "flood",
  severity: "warning",
  areas: ["Matara"],
  translations: { en: text, si: text, ta: text },
};
const onSaved = vi.fn();

const open = (notice) =>
  render(<NoticeEditor notice={notice} onEdit={() => {}} onSaved={onSaved} />);
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name) => fireEvent.click(screen.getByRole("button", { name }));
const error = () => screen.getByRole("alert").textContent;

beforeEach(() => {
  createNotice.mockResolvedValue(draft);
  updateNotice.mockResolvedValue(draft);
  submitNotice.mockResolvedValue({ ...draft, status: "pending" });
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("saves a draft with only the languages that are written", async () => {
  open();
  type("Title in English", "Flood");
  type("Message in English", "Move to higher ground.");
  type("Hazard", "flood");
  type("Severity", "warning");
  type("Areas", "Matara, , Galle ");
  press("Save draft");

  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(draft, "Draft saved."));
  expect(createNotice).toHaveBeenCalledWith({
    hazard: "flood",
    severity: "warning",
    areas: ["Matara", "Galle"],
    translations: { en: text },
  });
  expect(submitNotice).not.toHaveBeenCalled();
});

test("does not submit while a language is missing, and opens that language", () => {
  open({ ...draft, translations: { en: text, si: text } });
  press("Submit for approval");

  expect(error()).toBe("Add Tamil before submitting.");
  expect(screen.getByLabelText("Title in Tamil")).toBeTruthy();
  expect(updateNotice).not.toHaveBeenCalled();
});

test("a title without a message is not saved", () => {
  open({ ...draft, translations: { en: { ...text, body: " " } } });
  press("Save draft");

  expect(error()).toBe("English needs both a title and a message.");
  expect(updateNotice).not.toHaveBeenCalled();
});

test("says the draft is safe when saving works but submitting fails", async () => {
  submitNotice.mockRejectedValue(new Error("Unable to connect."));
  open(draft);
  press("Submit for approval");

  await waitFor(() =>
    expect(onSaved).toHaveBeenCalledWith(
      draft,
      "Draft saved, but not submitted. Unable to connect."
    )
  );
});
