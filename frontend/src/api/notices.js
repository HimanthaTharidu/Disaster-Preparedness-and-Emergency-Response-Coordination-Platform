import axios from "axios";
import { requestAuthenticated } from "./auth.js";

export const languages = [
  { code: "en", label: "English" },
  { code: "si", label: "Sinhala" },
  { code: "ta", label: "Tamil" },
];

async function request(path, options = { method: "GET" }) {
  try {
    const response = await requestAuthenticated(`/notices${path}`, options);
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    if (!error.response) {
      throw new Error("Unable to connect. Please try again.");
    }

    const { status, data } = error.response;

    if (data?.issues) {
      throw new Error("Some details are not valid. Check the form and try again.");
    }

    throw new Error(data?.error || `Request failed (${status}).`);
  }
}

export async function getNotices() {
  const data = await request("");
  return Array.isArray(data.notices) ? data.notices : [];
}

export async function createNotice(notice) {
  return (await request("", { method: "POST", data: notice })).notice;
}

export async function updateNotice(id, notice) {
  return (await request(`/${id}`, { method: "PATCH", data: notice })).notice;
}

export async function submitNotice(id) {
  return (await request(`/${id}/submit`, { method: "POST" })).notice;
}

export async function reviewNotice(id, status) {
  return (await request(`/${id}/review`, { method: "POST", data: { status } }))
    .notice;
}
