import { afterEach, beforeEach, expect, test, vi } from "vitest";

import api from "./axiosInstance.js";
import {
  clearSession,
  hasSession,
  requestAuthenticated,
  signIn,
} from "./auth.js";
import { AxiosError } from "axios";

const user = { id: "1", name: "Operator One", role: "operator" };

// Stands in for the API. Each test says what a path answers.
let answers;
let calls;

function fail(status) {
  return new AxiosError("failed", undefined, undefined, undefined, { status });
}

beforeEach(async () => {
  calls = [];
  answers = { "/auth/login": () => ({ user }) };

  vi.spyOn(api, "request").mockImplementation(async ({ url }) => {
    calls.push(url);
    return { data: answers[url]() };
  });

  await signIn({ identifier: "operator@dpercp.test", password: "x" });
  calls = [];
});

afterEach(() => {
  clearSession();
  vi.restoreAllMocks();
});

test("an expired access token is refreshed and the request is sent again", async () => {
  let expired = true;
  answers["/auth/refresh"] = () => {
    expired = false;
    return { user };
  };
  answers["/incidents"] = () => {
    if (expired) throw fail(401);
    return { incidents: [] };
  };

  const response = await requestAuthenticated("/incidents");

  expect(response.data).toEqual({ incidents: [] });
  expect(calls).toEqual(["/incidents", "/auth/refresh", "/incidents"]);
});

test("requests that expire together share one refresh", async () => {
  let expired = true;
  answers["/auth/refresh"] = () => {
    expired = false;
    return { user };
  };
  answers["/incidents"] = answers["/shelters"] = () => {
    if (expired) throw fail(401);
    return {};
  };

  await Promise.all([
    requestAuthenticated("/incidents"),
    requestAuthenticated("/shelters"),
  ]);

  expect(calls.filter((url) => url === "/auth/refresh")).toHaveLength(1);
});

test("the session ends when the refresh token is rejected", async () => {
  answers["/incidents"] = () => {
    throw fail(401);
  };
  answers["/auth/refresh"] = () => {
    throw fail(401);
  };

  await expect(requestAuthenticated("/incidents")).rejects.toThrow(
    "Your session has expired"
  );
  expect(hasSession()).toBe(false);
});

test("a 403 is not treated as an expired session", async () => {
  answers["/incidents"] = () => {
    throw fail(403);
  };

  await expect(requestAuthenticated("/incidents")).rejects.toThrow();
  expect(calls).toEqual(["/incidents"]);
  expect(hasSession()).toBe(true);
});
