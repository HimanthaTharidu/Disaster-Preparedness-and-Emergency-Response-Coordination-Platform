import TeamStatusBadge from "./TeamStatusBadge";

export default function TeamDetailsPanel({ team, onAddVolunteer, onAssignTask }) {
  if (!team) {
    return (
      <aside className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        Select a team to view its details.
      </aside>
    );
  }

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">{team.name}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {team.area?.name || "Area not set"}
          </p>
        </div>
        <TeamStatusBadge status={team.status} />
      </div>

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Members ({team.members?.length || 0})
      </h3>

      {team.members?.length ? (
        <ul className="mt-2 divide-y divide-slate-100">
          {team.members.map((membership) => {
            const volunteer = membership.volunteer;

            return (
              <li key={volunteer.id} className="py-3">
                <p className="text-sm font-medium text-slate-800">
                  {volunteer.user?.name || "Volunteer"}
                  {team.leaderId === volunteer.id ? " · Leader" : ""}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {volunteer.skills?.length
                    ? volunteer.skills
                        .map((item) => item.skill?.name)
                        .filter(Boolean)
                        .join(", ")
                    : "No skills listed"}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-500">No members yet.</p>
      )}

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={() => onAssignTask(team)}
          className="h-10 rounded-lg bg-[#203d63] px-3 text-sm font-semibold text-white hover:bg-[#172f4e]"
        >
          Assign to a task
        </button>

        <button
          type="button"
          onClick={() => onAddVolunteer(team)}
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-[#203d63] hover:bg-slate-50"
        >
          Add volunteer
        </button>
      </div>
    </aside>
  );
}