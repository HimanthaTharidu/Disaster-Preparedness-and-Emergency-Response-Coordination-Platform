import { useEffect, useState } from "react";
import { getTasks } from "../../api/tasks";

export default function AssignTaskModal({ team, onClose, onSave }) {
  const [tasks, setTasks] = useState([]);
  const [taskId, setTaskId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!team) return;

    let cancelled = false;

    async function loadTasks() {
      setLoading(true);
      setError("");

      try {
        const rows = await getTasks();

        if (!cancelled) {
          // Only offer tasks in the same area as this team.
          setTasks(rows.filter((task) => task.areaId === team.areaId));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load tasks.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [team]);

  if (!team) return null;

  const availableTasks = tasks.filter(
    (task) =>
      !task.teams?.some(
        (assignment) =>
          assignment.teamId === team.id || assignment.team?.id === team.id
      )
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (!taskId) {
      setError("Choose a task.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const task = tasks.find((item) => item.id === taskId);
      const existingTeamIds = (task?.teams || []).map(
        (assignment) => assignment.teamId || assignment.team?.id
      );

      await onSave(taskId, [...new Set([...existingTeamIds, team.id])]);
    } catch (err) {
      setError(err.message || "Unable to assign the team.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-task-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <form onSubmit={handleSubmit}>
          <header className="border-b border-slate-100 px-6 py-5">
            <h2
              id="assign-task-title"
              className="text-lg font-semibold text-slate-900"
            >
              Assign {team.name} to a task
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose an unassigned task in {team.area?.name || "this area"}.
            </p>
          </header>

          <div className="space-y-3 p-6">
            {loading ? (
              <p className="text-sm text-slate-500">Loading tasks…</p>
            ) : availableTasks.length === 0 ? (
              <p className="text-sm text-slate-500">
                No unassigned tasks are available in this area.
              </p>
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Task
                </span>
                <select
                  value={taskId}
                  onChange={(event) => setTaskId(event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="">Select a task</option>
                  {availableTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title} · {task.status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
          </div>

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
              disabled={loading || saving || !taskId}
              className="h-10 rounded-lg bg-[#203d63] px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Assigning…" : "Assign team"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}