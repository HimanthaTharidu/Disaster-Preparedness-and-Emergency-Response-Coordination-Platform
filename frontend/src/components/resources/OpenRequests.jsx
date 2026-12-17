export default function OpenRequests({ requests }) {
  const openRequests = requests.filter((request) => request.status === "pending");

  return (
    <section className="h-full rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">
        Open requests from the field
      </h2>

      {openRequests.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">
          There are no pending resource requests.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {openRequests.map((request) => (
            <li
              key={request.id}
              className="rounded-lg border border-slate-200 p-3"
            >
              <ul className="space-y-1">
                {request.items?.map((item) => (
                  <li
                    key={item.id}
                    className="text-sm font-medium text-slate-900"
                  >
                    {new Intl.NumberFormat().format(item.quantity)}{" "}
                    {item.resource?.name ?? "resource"}
                  </li>
                ))}
              </ul>

              <p className="mt-2 text-sm text-slate-600">
                {request.destination}
              </p>
              {request.notes && (
                <p className="mt-1 text-xs text-slate-500">{request.notes}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}