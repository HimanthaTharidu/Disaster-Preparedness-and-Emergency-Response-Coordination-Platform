const styles = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  inactive: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export default function TeamStatusBadge({ status }) {
  const value = String(status || "inactive").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        styles[value] || styles.inactive
      }`}
    >
      {value === "active" ? "Active" : "Inactive"}
    </span>
  );
}