import { useEffect, useMemo, useState } from "react";

export default function TeamFormModal({
  open,
  areas = [],
  volunteers = [],
  saving = false,
  error = "",
  onClose,
  onSave,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [areaId, setAreaId] = useState("");
  const [memberIds, setMemberIds] = useState([]);
  const [leaderId, setLeaderId] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!open) return;

    setName("");
    setDescription("");
    setAreaId("");
    setMemberIds([]);
    setLeaderId("");
    setFormError("");
  }, [open]);

  const areaVolunteers = useMemo(
    () =>
      volunteers.filter(
        (volunteer) =>
          !areaId ||
          volunteer.areaId === areaId ||
          volunteer.area?.id === areaId
      ),
    [volunteers, areaId]
  );

  if (!open) return null;

  function changeArea(nextAreaId) {
    setAreaId(nextAreaId);
    setMemberIds([]);
    setLeaderId("");
    setFormError("");
  }

  function toggleMember(volunteerId) {
    setMemberIds((current) => {
      const next = current.includes(volunteerId)
        ? current.filter((id) => id !== volunteerId)
        : [...current, volunteerId];

      if (!next.includes(leaderId)) setLeaderId("");
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Enter a team name.");
      return;
    }

    if (!areaId) {
      setFormError("Choose an area.");
      return;
    }

    if (memberIds.length === 0) {
      setFormError("Choose at least one team member.");
      return;
    }

    if (!leaderId || !memberIds.includes(leaderId)) {
      setFormError("Choose a leader from the selected team members.");
      return;
    }

    await onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      areaId,
      leaderId,
      memberIds,
    });
  }

  const message = formError || error;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-form-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <form onSubmit={handleSubmit}>
          <header className="border-b border-slate-100 px-6 py-5">
            <h2
              id="team-form-title"
              className="text-lg font-semibold text-slate-900"
            >
              Add team
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose an area, team members, and a leader.
            </p>
          </header>

          <div className="space-y-5 px-6 py-5">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Team name
              </span>
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={100}
                required
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#203d63] focus:ring-2 focus:ring-[#203d63]/15"
                placeholder="e.g. Rescue Team B"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Description <span className="font-normal text-slate-400">Optional</span>
              </span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={500}
                rows={2}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#203d63] focus:ring-2 focus:ring-[#203d63]/15"
                placeholder="What does this team handle?"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Area
              </span>
              <select
                value={areaId}
                onChange={(event) => changeArea(event.target.value)}
                required
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#203d63] focus:ring-2 focus:ring-[#203d63]/15"
              >
                <option value="">Select an area</option>
                {areas
                  .filter((area) => area.isActive !== false)
                  .map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
              </select>
            </label>

            <fieldset disabled={!areaId || saving}>
              <legend className="text-sm font-medium text-slate-700">
                Team members
              </legend>
              <p className="mb-2 mt-1 text-xs text-slate-500">
                Select at least one member, then choose the leader.
              </p>

              <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                {!areaId ? (
                  <p className="p-2 text-sm text-slate-500">
                    Select an area first.
                  </p>
                ) : areaVolunteers.length === 0 ? (
                  <p className="p-2 text-sm text-slate-500">
                    No active volunteers are available in this area.
                  </p>
                ) : (
                  areaVolunteers.map((volunteer) => {
                    const volunteerId = volunteer.id;
                    const selected = memberIds.includes(volunteerId);
                    const volunteerName =
                      volunteer.user?.name || volunteer.name || "Volunteer";

                    return (
                      <div
                        key={volunteerId}
                        className="flex items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-slate-50"
                      >
                        <label className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleMember(volunteerId)}
                            className="accent-[#203d63]"
                          />
                          <span className="truncate">{volunteerName}</span>
                        </label>

                        <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
                          <input
                            type="radio"
                            name="team-leader"
                            value={volunteerId}
                            checked={leaderId === volunteerId}
                            disabled={!selected}
                            onChange={() => setLeaderId(volunteerId)}
                            className="accent-[#203d63]"
                          />
                          Leader
                        </label>
                      </div>
                    );
                  })
                )}
              </div>
            </fieldset>

            {message && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {message}
              </p>
            )}
          </div>

          <footer className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-lg bg-[#203d63] px-4 text-sm font-semibold text-white hover:bg-[#172f4e] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Creating…" : "Create team"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}