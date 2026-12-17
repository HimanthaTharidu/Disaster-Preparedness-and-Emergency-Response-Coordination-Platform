export default function ResourceSummary({ inventory }) {
  const totals = new Map();

  for (const row of inventory) {
    const resource = row.resource;
    if (!resource) continue;

    const current = totals.get(resource.id) ?? {
      resource,
      quantity: 0,
      depots: new Set(),
    };

    current.quantity += row.quantity ?? 0;
    if (row.depot?.id) current.depots.add(row.depot.id);
    totals.set(resource.id, current);
  }

  const cards = [...totals.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 4);

  if (!cards.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        No inventory has been recorded yet.
      </div>
    );
  }

  return (
    <section
      aria-label="Resource totals"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ resource, quantity, depots }) => (
        <article
          key={resource.id}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <p className="text-sm text-slate-600">{resource.name}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {new Intl.NumberFormat().format(quantity)}{" "}
            <span className="text-base font-normal">{resource.unit}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Stored at {depots.size} {depots.size === 1 ? "depot" : "depots"}
          </p>
        </article>
      ))}
    </section>
  );
}