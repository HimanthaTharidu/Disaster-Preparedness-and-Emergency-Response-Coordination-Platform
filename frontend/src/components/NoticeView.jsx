import { useState } from "react";

import { languages, reviewNotice } from "../api/notices.js";
import { capitalize } from "../utils/hazards.js";

const buttonStyles =
  "inline-flex min-h-12 items-center justify-center rounded-lg px-5 text-sm font-medium transition " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64] " +
  "disabled:cursor-wait disabled:opacity-60";

const formatDate = (date) =>
  new Date(date).toLocaleString("en-LK", {
    dateStyle: "long",
    timeStyle: "short",
  });

export default function NoticeView({ notice, canReview, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function review(status) {
    if (
      status === "approved" &&
      !window.confirm(
        "Approve this notice? Everyone signed in will see it, and it cannot be edited or withdrawn afterwards."
      )
    ) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      const saved = await reviewNotice(notice.id, status);
      onSaved(saved, status === "approved" ? "Notice approved." : "Notice rejected.");
    } catch (err) {
      setError(err.message || "Unable to review the notice.");
    } finally {
      setSaving(false);
    }
  }

  const details = [
    ["Hazard", capitalize(notice.hazard)],
    ["Areas", notice.areas.join(", ")],
    notice.submittedAt && ["Submitted", formatDate(notice.submittedAt)],
    notice.approvedAt && ["Approved", formatDate(notice.approvedAt)],
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      <dl className="space-y-2 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="flex gap-3">
            <dt className="w-20 shrink-0 text-slate-500">{label}</dt>
            <dd className="min-w-0 break-words text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>

      {languages.map(({ code, label }) => {
        const text = notice.translations[code];

        return (
          <section key={code} className="border-t border-slate-200 pt-4">
            <h3 className="text-sm text-slate-500">{label}</h3>
            {text ? (
              <div lang={code} className="mt-1 break-words text-slate-800">
                <p className="font-semibold">{text.title}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6">
                  {text.body}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-600">Not written yet.</p>
            )}
          </section>
        );
      })}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {canReview && (
        <div className="border-t border-slate-200 pt-4">
          <p className="text-sm text-slate-600">
            A rejected notice goes back to its author to edit. Tell them what to
            change, because the reason is not saved here.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={saving}
              onClick={() => review("rejected")}
              className={`${buttonStyles} border border-slate-300 text-slate-700 hover:bg-slate-50`}
            >
              Reject
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => review("approved")}
              className={`${buttonStyles} bg-[#293d64] text-white hover:bg-[#203252]`}
            >
              Approve
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
