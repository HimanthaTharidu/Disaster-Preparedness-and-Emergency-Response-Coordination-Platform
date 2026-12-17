import { useEffect, useState } from "react";
import { getResourceDashboard } from "../api/resource.js";
import InventoryTable from "../components/resources/InventoryTable.jsx";
import OpenRequests from "../components/resources/OpenRequests.jsx";
import ResourceSummary from "../components/resources/ResourceSummary.jsx";

export default function Resources() {
  const [data, setData] = useState({
    inventory: [],
    depots: [],
    requests: [],
    movements: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");
        const result = await getResourceDashboard();
        if (active) setData(result);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load resource data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-semibold text-slate-900">
          Resources and inventory
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Stock levels across depots and requests from the field.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-600">Loading resource data…</p>
      ) : (
        <>
          <ResourceSummary inventory={data.inventory} />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,0.85fr)]">
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Inventory by depot
                </h2>
              </div>
              <InventoryTable
                inventory={data.inventory}
                movements={data.movements}
              />
            </section>

            <OpenRequests requests={data.requests} />
          </div>
        </>
      )}
    </div>
  );
}