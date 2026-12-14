import { useMemo, useState } from "react";

export default function AddVolunteerModal({
  team,
  volunteers = [],
  saving = false,
  error = "",
  onClose,
  onSave,
}) {
  const [selectedIds, setSelectedIds] = useState([]);

  const availableVolunteers = useMemo(() => {
    const currentIds = new Set(
      (team?.members || []).map(
        (membership) => membership.volunteerId || membership.volunteer?.id
      )
    );

    return volunteers.filter((volunteer) => {
      const sameArea =
        volunteer.areaId === team?.areaId ||
        volunteer.area?.id === team?.areaId;

      return sameArea && !currentIds.has(volunteer.id);
    });
  }, [team, volunteers]);

  if (!team) return null;

  function toggleVolunteer(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (selectedIds.length > 0) await onSave(selectedIds);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-volunteer-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <form onSubmit={handleSubmit}>
          <header className="border-b border-slate-100 px-6 py-5">
            <h2
              id="add-volunteer-title"
              className="text-lg font-semibold text-slate-900"
            >
              Add volunteers to {team.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose active volunteers from {team.area?.name || "this area"}.
            </p>
          </header>

          <div className="max-h-80 space-y-1 overflow-y-auto p-4">
            {availableVolunteers.length === 0 ? (
              <p className="p-3 text-sm text-slate-500">
                No additional active volunteers are available in this area.
              </p>
            ) : (
              availableVolunteers.map((volunteer) => (
                <label
                  key={volunteer.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(volunteer.id)}
                    onChange={() => toggleVolunteer(volunteer.id)}
                    disabled={saving}
                    className="accent-[#203d63]"
                  />
                  <span className="text-sm text-slate-800">
                    {volunteer.user?.name || volunteer.name || "Volunteer"}
                  </span>
                </label>
              ))
            )}
          </div>

          {error && (
            <p role="alert" className="mx-6 mb-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <footer className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || selectedIds.length === 0}
              className="h-10 rounded-lg bg-[#203d63] px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Adding…" : "Add selected"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}