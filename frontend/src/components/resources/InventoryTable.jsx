function formatDate(value) {
  if (!value) return "No movement recorded";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No movement recorded";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function findLastMovement(row, movements) {
  return movements
    .filter(
      (movement) =>
        movement.resourceId === row.resourceId &&
        (movement.fromDepotId === row.depotId ||
          movement.toDepotId === row.depotId)
    )
    .sort(
      (a, b) =>
        new Date(b.movedAt).getTime() - new Date(a.movedAt).getTime()
    )[0];
}

export default function InventoryTable({ inventory, movements }) {
  if (!inventory.length) {
    return (
      <div className="p-6 text-sm text-slate-600">
        Inventory records will appear here when stock is added to a depot.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        <thead className="bg-slate-100 text-xs text-slate-600">
          <tr>
            <th className="px-4 py-3 font-medium">Resource</th>
            <th className="px-4 py-3 font-medium">Location</th>
            <th className="px-4 py-3 font-medium">Quantity</th>
            <th className="px-4 py-3 font-medium">Last movement</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((row) => {
            const movement = findLastMovement(row, movements);

            return (
              <tr key={row.id} className="border-t border-slate-200">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {row.resource?.name ?? "Unknown resource"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {row.depot?.location ?? row.depot?.name ?? "Unknown depot"}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {new Intl.NumberFormat().format(row.quantity)}{" "}
                  {row.resource?.unit}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {movement
                    ? `${movement.type.replaceAll("_", " ")} · ${formatDate(
                        movement.movedAt
                      )}`
                    : "No movement recorded"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}