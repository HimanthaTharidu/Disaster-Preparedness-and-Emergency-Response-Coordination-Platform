import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

import {
  createNotice,
  languages,
  submitNotice,
  updateNotice,
} from "../api/notices.js";
import { capitalize, hazards } from "../utils/hazards.js";
import Field from "./Field.jsx";

const emptyText = { title: "", body: "" };

export default function NoticeEditor({ notice, onEdit, onSaved }) {
  const [language, setLanguage] = useState(
    () => languages.find(({ code }) => notice?.translations[code])?.code ?? "en"
  );
  const [texts, setTexts] = useState(notice?.translations ?? {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const unsaved = useRef(false);

  // The list and the menu stay clickable beside the form, so ask before losing text.
  useEffect(() => {
    function checkLink(event) {
      if (
        unsaved.current &&
        event.target.closest("a[href]") &&
        !window.confirm("Leave without saving this notice?")
      ) {
        event.preventDefault();
      }
    }

    function checkReload(event) {
      if (unsaved.current) event.preventDefault();
    }

    document.addEventListener("click", checkLink, true);
    window.addEventListener("beforeunload", checkReload);

    return () => {
      document.removeEventListener("click", checkLink, true);
      window.removeEventListener("beforeunload", checkReload);
    };
  }, []);

  const text = texts[language] ?? emptyText;
  const { label } = languages.find((item) => item.code === language);

  function changeText(event) {
    const { name, value } = event.target;
    setTexts({ ...texts, [language]: { ...text, [name]: value } });
  }

  function isComplete(code) {
    return Boolean(texts[code]?.title.trim() && texts[code]?.body.trim());
  }

  function findProblem(submitting) {
    // A language that was saved before cannot be removed, only changed.
    const unfinished = languages.find(
      ({ code }) =>
        !isComplete(code) &&
        (texts[code]?.title.trim() ||
          texts[code]?.body.trim() ||
          notice?.translations[code])
    );

    if (unfinished) {
      setLanguage(unfinished.code);
      return `${unfinished.label} needs both a title and a message.`;
    }

    const missing = languages.filter(({ code }) => !isComplete(code));

    if (missing.length === languages.length) {
      return "Write the notice in at least one language.";
    }

    if (submitting && missing.length > 0) {
      setLanguage(missing[0].code);
      return `Add ${missing
        .map((item) => item.label)
        .join(" and ")} before submitting.`;
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const submitting = event.nativeEvent.submitter?.value === "submit";
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const areas = fields.areas
      .split(",")
      .map((area) => area.trim())
      .filter(Boolean);

    const problem =
      areas.length === 0 ? "Add at least one area." : findProblem(submitting);

    setError(problem);
    if (problem) return;

    const data = {
      hazard: fields.hazard,
      severity: fields.severity,
      areas,
      translations: Object.fromEntries(
        languages
          .filter(({ code }) => isComplete(code))
          .map(({ code }) => [code, texts[code]])
      ),
    };

    let saved;

    try {
      setSaving(true);

      saved = notice
        ? await updateNotice(notice.id, data)
        : await createNotice(data);
      unsaved.current = false;

      if (submitting) {
        saved = await submitNotice(saved.id);
      }

      onSaved(saved, submitting ? "Sent for approval." : "Draft saved.");
    } catch (err) {
      if (saved) {
        onSaved(saved, `Draft saved, but not submitted. ${err.message}`);
      } else {
        setError(err.message || "Unable to save the notice.");
      }
    } finally {
      setSaving(false);
    }
  }

  const hazardOptions =
    notice && !hazards.includes(notice.hazard)
      ? [notice.hazard, ...hazards]
      : hazards;

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => {
        unsaved.current = true;
        onEdit();
      }}
    >
      <fieldset disabled={saving} className="min-w-0 space-y-4 disabled:opacity-60">
        <div
          role="group"
          aria-label="Language"
          className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
        >
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              aria-pressed={language === item.code}
              onClick={() => setLanguage(item.code)}
              className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-md text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64] ${
                language === item.code
                  ? "bg-[#293d64] text-white"
                  : "text-slate-700 hover:bg-slate-200"
              }`}
            >
              {item.label}
              {isComplete(item.code) && <Check size={15} aria-label="written" />}
            </button>
          ))}
        </div>

        <Field
          label={`Title in ${label}`}
          name="title"
          lang={language}
          required={false}
          maxLength={200}
          value={text.title}
          onChange={changeText}
        />

        <Field
          label={`Message in ${label}`}
          name="body"
          as="textarea"
          lang={language}
          rows={6}
          required={false}
          maxLength={5000}
          value={text.body}
          onChange={changeText}
          hint="Say what is happening and what people should do."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Hazard"
            name="hazard"
            as="select"
            defaultValue={notice?.hazard ?? ""}
          >
            <option value="" disabled>
              Select a hazard
            </option>
            {hazardOptions.map((hazard) => (
              <option key={hazard} value={hazard}>
                {capitalize(hazard)}
              </option>
            ))}
          </Field>

          <Field
            label="Severity"
            name="severity"
            as="select"
            defaultValue={notice?.severity ?? ""}
          >
            <option value="" disabled>
              Select a severity
            </option>
            <option value="advisory">Advisory</option>
            <option value="warning">Warning</option>
            <option value="emergency">Emergency</option>
          </Field>
        </div>

        <Field
          label="Areas"
          name="areas"
          defaultValue={notice?.areas.join(", ")}
          hint="Separate areas with commas."
        />
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <p className="mt-5 text-sm text-slate-600">
        You can save a draft in one language. Submitting needs all three, and an
        admin then approves or rejects the notice.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          value="save"
          disabled={saving}
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64] disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save draft"}
        </button>

        <button
          type="submit"
          value="submit"
          disabled={saving}
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#293d64] px-5 text-sm font-medium text-white transition hover:bg-[#203252] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64] disabled:cursor-wait disabled:opacity-60"
        >
          Submit for approval
        </button>
      </div>
    </form>
  );
}
