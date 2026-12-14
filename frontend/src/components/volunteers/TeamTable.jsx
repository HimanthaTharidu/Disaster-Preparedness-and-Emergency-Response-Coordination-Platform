import TeamStatusBadge from "./TeamStatusBadge";

function LoadingRows() {
  return Array.from({ length: 6 }, (_, index) => (
    <tr key={index} className="border-t border-slate-100">
      {Array.from({ length: 5 }, (_, cellIndex) => (
        <td key={cellIndex} className="px-4 py-3">
          <div className="h-4 animate-pulse rounded bg-slate-200" />
        </td>
      ))}
    </tr>
  ));
}

export default function TeamTable({
  teams,
  selectedId,
  onSelect,
  loading,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Area</th>
              <th className="px-4 py-3 font-medium">Leader</th>
              <th className="px-4 py-3 font-medium">Members</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <LoadingRows />
            ) : teams.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                  No teams match these filters.
                </td>
              </tr>
            ) : (
              teams.map((team) => (
                <tr
                  key={team.id}
                  onClick={() => onSelect(team.id)}
                  className={`cursor-pointer border-t border-slate-100 hover:bg-slate-50 ${
                    selectedId === team.id ? "bg-blue-50/70" : ""
                  }`}
                >
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {team.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {team.area?.name || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {team.leader?.user?.name || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {team.members?.length || 0}
                  </td>
                  <td className="px-4 py-3">
                    <TeamStatusBadge status={team.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}