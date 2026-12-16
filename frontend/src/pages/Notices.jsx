import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Plus, RefreshCw, X } from "lucide-react";

import { getCurrentUser } from "../api/auth.js";
import { getNotices, languages } from "../api/notices.js";
import Field from "../components/Field.jsx";
import NoticeEditor from "../components/NoticeEditor.jsx";
import NoticeView from "../components/NoticeView.jsx";
import { capitalize } from "../utils/hazards.js";

const severityStyles = {
  emergency: "bg-[#c83e3e] text-white",
  warning: "bg-[#e8b84c] text-slate-900",
  advisory: "bg-slate-200 text-slate-700",
};

const statuses = {
  draft: { label: "Draft", style: "border-slate-400 text-slate-600" },
  pending: { label: "Pending", style: "border-amber-400 text-amber-800" },
  approved: { label: "Approved", style: "border-green-400 text-green-700" },
  rejected: { label: "Rejected", style: "border-slate-400 text-slate-600" },
};

const badgeStyles =
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium";

function SeverityBadge({ value }) {
  return (
    <span className={`${badgeStyles} ${severityStyles[value]}`}>
      {value === "emergency" && <AlertTriangle size={12} aria-hidden="true" />}
      {capitalize(value)}
    </span>
  );
}

function StatusBadge({ value }) {
  return (
    <span className={`${badgeStyles} border ${statuses[value].style}`}>
      {statuses[value].label}
    </span>
  );
}

function NoticeRow({ notice, selected, areasStyle, onOpen }) {
  const first = languages.find(({ code }) => notice.translations[code]);
  const missing = languages.filter(({ code }) => !notice.translations[code]);

  return (
    <tr
      className={`relative transition hover:bg-blue-50 ${
        selected ? "bg-blue-50" : ""
      }`}
    >
      <td className="px-4 py-3">
        {/* The link covers the whole row. */}
        <Link
          to={`/notices/${notice.id}`}
          onClick={onOpen}
          lang={first?.code}
          aria-current={selected ? "true" : undefined}
          className="line-clamp-2 break-words font-semibold text-[#263653] after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[#293d64]"
        >
          {notice.translations[first?.code]?.title}
        </Link>
        {missing.length > 0 && (
          <p className="mt-0.5 text-xs text-slate-500">
            Missing {missing.map((item) => item.label).join(" and ")}
          </p>
        )}
      </td>
      <td className="hidden px-4 py-3 sm:table-cell">
        {capitalize(notice.hazard)}
      </td>
      <td className="px-4 py-3">
        <SeverityBadge value={notice.severity} />
      </td>
      <td className={`px-4 py-3 ${areasStyle}`}>
        <span className="line-clamp-2">{notice.areas.join(", ")}</span>
      </td>
      <td className="px-4 py-3">
        <StatusBadge value={notice.status} />
      </td>
    </tr>
  );
}

function Panel({ id, notice, message, onEdit, onSaved }) {
  const user = getCurrentUser();
  const isAdmin = user?.role === "admin";
  const isNew = id === "new";
  const canEdit = isNew
    ? isAdmin || user?.role === "operator"
    : ["draft", "rejected"].includes(notice?.status) &&
      (isAdmin || notice.createdById === user?.id);

  // Opening another notice, or approving this one, replaces what had focus.
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus();
  }, [id, notice?.status]);

  let title = "Notice details";
  if (canEdit) title = isNew ? "New notice" : "Edit notice";
  else if (!notice) title = isNew ? "You cannot write notices" : "Notice not found";

  return (
    <section
      aria-labelledby="notice-heading"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="notice-heading"
          ref={heading}
          tabIndex={-1}
          className="text-base font-bold text-slate-800 outline-none"
        >
          {title}
        </h2>
        <Link
          to="/notices"
          className="-mr-3 inline-flex min-h-12 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#293d64]"
        >
          <X size={16} aria-hidden="true" />
          Close
        </Link>
      </div>

      {notice && (
        <div className="mt-1 flex flex-wrap gap-2">
          <SeverityBadge value={notice.severity} />
          <StatusBadge value={notice.status} />
        </div>
      )}

      <p
        role="status"
        className="mt-3 text-sm font-medium text-slate-800 empty:hidden"
      >
        {message}
      </p>

      <div className="mt-4">
        {canEdit ? (
          <NoticeEditor
            key={id}
            notice={notice}
            onEdit={onEdit}
            onSaved={onSaved}
          />
        ) : notice ? (
          <NoticeView
            key={id}
            notice={notice}
            canReview={isAdmin && notice.status === "pending"}
            onSaved={onSaved}
          />
        ) : (
          <p className="text-sm text-slate-600">
            {isNew
              ? "Ask an operator or an admin to write it."
              : "It may not be approved yet, or the link is wrong."}
          </p>
        )}
      </div>
    </section>
  );
}

export default function Notices() {
  const { id } = useParams();
  const navigate = useNavigate();

  const canWrite = ["operator", "admin"].includes(getCurrentUser()?.role);

  const [notices, setNotices] = useState([]);
  const [status, setStatus] = useState("");
  const [hazard, setHazard] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadNotices() {
    try {
      setLoading(true);
      setError("");
      setNotices(await getNotices());
    } catch (err) {
      setError(err.message || "Unable to load notices.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotices();
  }, []);

  function handleSaved(saved, text) {
    setNotices((current) => [
      saved,
      ...current.filter((item) => item.id !== saved.id),
    ]);
    setMessage(text);

    if (id === "new") {
      navigate(`/notices/${saved.id}`, { replace: true });
    }
  }

  const hazardOptions = [...new Set(notices.map((item) => item.hazard))].sort();
  const shown = notices.filter(
    (item) =>
      (!status || item.status === status) && (!hazard || item.hazard === hazard)
  );

  // Narrow tables drop Hazard and Areas, so Status stays in view.
  const areasStyle = id ? "hidden 2xl:table-cell" : "hidden md:table-cell";

  if (loading || error) {
    return (
      <div className="space-y-5">
        <h1 className="text-xl font-bold text-slate-800">Notices</h1>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-12 text-center">
          {loading ? (
            <>
              <RefreshCw
                size={18}
                className="mx-auto mb-2 animate-spin text-[#293d64]"
              />
              <p role="status" className="text-sm text-slate-600">
                Loading notices...
              </p>
            </>
          ) : (
            <>
              <p role="alert" className="text-sm text-slate-700">
                {error}
              </p>
              <button
                type="button"
                onClick={loadNotices}
                className="mt-4 min-h-12 rounded-lg bg-[#293d64] px-5 text-sm font-medium text-white hover:bg-[#203252]"
              >
                Try again
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        id
          ? "grid gap-5 xl:grid-cols-[minmax(0,1fr)_26rem] xl:items-start"
          : ""
      }
    >
      {/* On small screens the open notice takes the place of the list. */}
      <div className={`min-w-0 space-y-5 ${id ? "hidden xl:block" : ""}`}>
        <h1 className="text-xl font-bold text-slate-800">Notices</h1>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid grid-cols-2 gap-3 sm:w-96">
            {canWrite && (
              <Field
                label="Status"
                name="filter-status"
                as="select"
                required={false}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">All</option>
                {Object.entries(statuses).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Field>
            )}

            <Field
              label="Hazard"
              name="filter-hazard"
              as="select"
              required={false}
              value={hazard}
              onChange={(event) => setHazard(event.target.value)}
            >
              <option value="">All</option>
              {hazardOptions.map((item) => (
                <option key={item} value={item}>
                  {capitalize(item)}
                </option>
              ))}
            </Field>
          </div>

          {canWrite && (
            <Link
              to="/notices/new"
              onClick={() => setMessage("")}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#293d64] px-5 text-sm font-medium text-white transition hover:bg-[#203252] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64]"
            >
              <Plus size={18} aria-hidden="true" />
              New notice
            </Link>
          )}
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          {shown.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-slate-600">
              {notices.length > 0
                ? "No notices match these filters."
                : canWrite
                  ? "No notices yet. Use New notice to write the first one."
                  : "No approved notices yet."}
            </p>
          ) : (
            <table className="w-full text-left text-sm text-slate-700 max-sm:[&_:is(td,th)]:px-2.5">
              <thead>
                <tr className="bg-[#f0f3f8] text-xs text-slate-600">
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">
                    Hazard
                  </th>
                  <th className="px-4 py-3 font-medium">Severity</th>
                  <th className={`px-4 py-3 font-medium ${areasStyle}`}>
                    Areas
                  </th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => (
                  <NoticeRow
                    key={item.id}
                    notice={item}
                    selected={item.id === id}
                    areasStyle={areasStyle}
                    onOpen={() => setMessage("")}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {id && (
        <Panel
          id={id}
          notice={notices.find((item) => item.id === id)}
          message={message}
          onEdit={() => setMessage("")}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
