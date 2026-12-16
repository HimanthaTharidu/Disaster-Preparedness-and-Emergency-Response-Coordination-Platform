import { useEffect, useState } from "react";
import {
  getTasks,
  getTaskCreationOptions,
  createTask,
  updateTaskStatus,
  getTaskById,
} from "../api/tasks.js";
import { getCurrentUser } from "../api/auth.js";
import { X } from "lucide-react";

const columns = [
  { id: "pending", title: "Pending" },
  { id: "in_progress", title: "In progress" },
  { id: "completed", title: "Completed" },
  { id: "cancelled", title: "Cancelled" },
];

function TaskCard({ task, onStatusChange, isUpdating, statusError, onOpen }) {
  const assignedTeams = (task.teams ?? [])
    .map((assignment) => assignment.team?.name)
    .filter(Boolean);

  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : "No due date";

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => onOpen(task.id)}
        className="block w-full text-left focus:outline-none focus:ring-none focus:ring-blue-300"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-800">{task.title}</h3>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs capitalize text-slate-600">
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="mt-2 text-sm text-slate-500">{task.description}</p>
        )}

        <p className="mt-3 text-xs text-slate-500">
          Teams:{" "}
          {(task.teams ?? [])
            .map((assignment) => assignment.team?.name)
            .filter(Boolean)
            .join(", ") || "Unassigned"}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Due:{" "}
          {task.dueDate
            ? new Date(task.dueDate).toLocaleDateString()
            : "No due date"}
        </p>

        <span className="mt-2 inline-block text-xs font-medium text-[#203d63]">
          View task details
        </span>
      </button>

      <label className="mt-3 block text-xs text-slate-600">
        Status
        <select
          aria-label={`Status for ${task.title}`}
          value={task.status}
          disabled={isUpdating}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-sm disabled:opacity-60"
        >
          {columns.map((status) => (
            <option key={status.id} value={status.id}>
              {status.title}
            </option>
          ))}
        </select>
        {statusError && (
          <span role="alert" className="mt-1 block text-rose-700">
            {statusError}
          </span>
        )}
      </label>
    </article>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [areas, setAreas] = useState([]);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [savingTask, setSavingTask] = useState(false);
  const [taskFormError, setTaskFormError] = useState("");
  const [updatingTaskIds, setUpdatingTaskIds] = useState(() => new Set());
  const [statusErrors, setStatusErrors] = useState({});

  //realted to task detail view
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loadingTaskDetails, setLoadingTaskDetails] = useState(false);
  const [taskDetailsError, setTaskDetailsError] = useState("");

  async function openTaskDetails(taskId) {
    setSelectedTaskId(taskId);
    setSelectedTask(null);
    setTaskDetailsError("");
    setLoadingTaskDetails(true);

    try {
      setSelectedTask(await getTaskById(taskId));
    } catch (error) {
      setTaskDetailsError(
        error.response?.data?.error ||
          error.message ||
          "Could not load task details.",
      );
    } finally {
      setLoadingTaskDetails(false);
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    const previousTask = tasks.find((task) => task.id === taskId);
    if (!previousTask) return;

    setStatusErrors((current) => {
      const next = { ...current };
      delete next[taskId];
      return next;
    });

    setTasks((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, status: nextStatus } : task,
      ),
    );

    setUpdatingTaskIds((current) => new Set(current).add(taskId));

    try {
      const updatedTask = await updateTaskStatus(taskId, nextStatus);

      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, ...updatedTask } : task,
        ),
      );
    } catch (error) {
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, status: previousTask.status } : task,
        ),
      );

      setStatusErrors((current) => ({
        ...current,
        [taskId]:
          error.response?.data?.error ||
          error.message ||
          "Could not update the task status.",
      }));
    } finally {
      setUpdatingTaskIds((current) => {
        const next = new Set(current);
        next.delete(taskId);
        return next;
      });
    }
  }

  const [draft, setDraft] = useState({
    title: "",
    description: "",
    areaId: "",
    teamIds: [],
    priority: "medium",
    dueDate: "",
  });

  const canCreateTasks = getCurrentUser()?.role === "admin";

  async function openTaskForm() {
    setTaskFormError("");
    setShowTaskForm(true);

    try {
      const options = await getTaskCreationOptions();
      setAreas(options.areas);
      setAvailableTeams(options.teams);
    } catch (error) {
      setTaskFormError(
        error.response?.data?.error ||
          error.message ||
          "Could not load areas and teams.",
      );
    }
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    setTaskFormError("");

    if (!draft.areaId || draft.teamIds.length === 0) {
      setTaskFormError("Choose an area and at least one team.");
      return;
    }

    setSavingTask(true);

    try {
      const createdTask = await createTask({
        title: draft.title.trim(),
        description: draft.description.trim() || undefined,
        areaId: draft.areaId,
        teamIds: draft.teamIds,
        priority: draft.priority,
        dueDate: draft.dueDate
          ? new Date(draft.dueDate).toISOString()
          : undefined,
      });

      setTasks((current) => [createdTask, ...current]);
      setShowTaskForm(false);
      setDraft({
        title: "",
        description: "",
        areaId: "",
        teamIds: [],
        priority: "medium",
        dueDate: "",
      });
    } catch (error) {
      setTaskFormError(
        error.response?.data?.error ||
          error.message ||
          "Could not create the task.",
      );
    } finally {
      setSavingTask(false);
    }
  }

  const teamOptions = Array.from(
    new Map(
      tasks
        .flatMap((task) => task.teams ?? [])
        .map((assignment) => assignment.team)
        .filter(Boolean)
        .map((team) => [team.id, team]),
    ).values(),
  );

  const filteredTasks = tasks.filter((task) => {
    const matchesTeam =
      selectedTeam === "all" ||
      (task.teams ?? []).some(
        (assignment) => assignment.team?.id === selectedTeam,
      );

    const matchesPriority =
      selectedPriority === "all" || task.priority === selectedPriority;

    return matchesTeam && matchesPriority;
  });

  useEffect(() => {
    let cancelled = false;

    getTasks()
      .then((result) => {
        if (!cancelled) setTasks(result);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Board</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, assign and track response tasks
          </p>
        </div>
      </header>

      <section
        aria-label="Task filters"
        className="flex flex-wrap items-end gap-3 bg-[#f5f7fb] py-2"
      >
        <label className="min-w-[150px] flex-1 text-xs font-medium text-slate-800">
          Team
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="mt-1 block h-[31px] w-full rounded-md border border-slate-200 bg-white px-2 text-xs font-normal text-slate-700"
          >
            <option value="all">All</option>
            {teamOptions.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-[150px] flex-1 text-xs font-medium text-slate-800">
          Priority
          <select
            value={selectedPriority}
            onChange={(event) => setSelectedPriority(event.target.value)}
            className="mt-1 block h-[31px] w-full rounded-md border border-slate-200 bg-white px-2 text-xs"
          >
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>

        {canCreateTasks && (
          <button
            type="button"
            onClick={openTaskForm}
            className="h-[31px] rounded-md bg-[#203d63] px-3 text-xs font-semibold text-white hover:bg-[#172f4d]"
          >
            New task
          </button>
        )}
      </section>

      {showTaskForm && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            onSubmit={handleCreateTask}
            style={{
              minHeight: "min(48rem, calc(100dvh - 6rem))",
              maxHeight: "calc(100dvh - 1rem)",
            }}
            className="relative w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="task-modal-title"
                  className="text-xl font-semibold text-slate-800"
                >
                  Add New Task
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Enter the task details and assign an operational team.
                </p>
              </div>
            </header>

            <label className="block text-sm text-slate-700">
              Task title
              <input
                required
                minLength={3}
                maxLength={150}
                value={draft.title}
                onChange={(event) =>
                  setDraft({ ...draft, title: event.target.value })
                }
                placeholder="Enter task title"
                className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 text-base outline-none focus:border-blue-500"
              />
            </label>

            <label className="block text-sm text-slate-700">
              Description
              <textarea
                value={draft.description}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
                placeholder="Enter task details"
                rows={3}
                className="mt-2 w-full rounded-lg border border-slate-200 p-4 text-base outline-none focus:border-blue-500"
              />
            </label>

            <label className="block text-sm text-slate-700">
              Area
              <select
                required
                value={draft.areaId}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    areaId: event.target.value,
                    teamIds: [],
                  })
                }
                className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base"
              >
                <option value="">Select an area</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </label>

            <fieldset>
              <legend className="text-sm text-slate-700">
                Assign at least one active team
              </legend>

              <div className="mt-2 flex flex-wrap gap-4">
                {availableTeams
                  .filter(
                    (team) =>
                      team.areaId === draft.areaId && team.status === "active",
                  )
                  .map((team) => (
                    <label
                      key={team.id}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={draft.teamIds.includes(team.id)}
                        onChange={(event) => {
                          const teamIds = event.target.checked
                            ? [...draft.teamIds, team.id]
                            : draft.teamIds.filter((id) => id !== team.id);

                          setDraft({ ...draft, teamIds });
                        }}
                      />
                      {team.name}
                    </label>
                  ))}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-700">
                Priority
                <select
                  value={draft.priority}
                  onChange={(event) =>
                    setDraft({ ...draft, priority: event.target.value })
                  }
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-base"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>

              <label className="block text-sm text-slate-700">
                Due date
                <input
                  type="datetime-local"
                  value={draft.dueDate}
                  onChange={(event) =>
                    setDraft({ ...draft, dueDate: event.target.value })
                  }
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 text-base"
                />
              </label>
            </div>

            {taskFormError && (
              <p role="alert" className="text-sm text-rose-700">
                {taskFormError}
              </p>
            )}

            <footer className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowTaskForm(false)}
                className="rounded-lg border border-slate-200 px-5 py-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingTask}
                className="rounded-lg bg-[#203d63] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172f4d] disabled:opacity-60"
              >
                {savingTask ? "Saving…" : "Create task"}
              </button>
            </footer>
          </form>
        </div>
      )}
      {loading ? (
        <p role="status" className="rounded-lg bg-white p-8 text-slate-500">
          Loading tasks…
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-rose-50 p-8 text-rose-700">
          Could not load tasks: {error}
        </p>
      ) : tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          No tasks yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.id,
            );

            return (
              <section
                key={column.id}
                aria-labelledby={`column-${column.id}`}
                className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <header className="mb-3 flex items-center justify-between px-1">
                  <h2
                    id={`column-${column.id}`}
                    className="text-sm font-semibold text-slate-800"
                  >
                    {column.title}
                  </h2>
                  <span className="text-xs text-slate-500">
                    {columnTasks.length}
                  </span>
                </header>

                <div className="space-y-3">
                  {columnTasks.length > 0 ? (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onStatusChange={handleStatusChange}
                        isUpdating={updatingTaskIds.has(task.id)}
                        statusError={statusErrors[task.id]}
                        onOpen={openTaskDetails}
                      />
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-200 bg-white p-4 text-center text-xs text-slate-400">
                      No tasks in this column
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selectedTaskId && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedTaskId(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-details-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4">
              <h2
                id="task-details-title"
                className="text-xl font-semibold text-slate-800"
              >
                Task details
              </h2>

              <button
                type="button"
                aria-label="Close task details"
                onClick={() => setSelectedTaskId(null)}
                className="text-2xl leading-none text-slate-500 hover:text-slate-800"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            {loadingTaskDetails ? (
              <p role="status" className="mt-5 text-sm text-slate-500">
                Loading task details…
              </p>
            ) : taskDetailsError ? (
              <p role="alert" className="mt-5 text-sm text-rose-700">
                {taskDetailsError}
              </p>
            ) : selectedTask ? (
              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {selectedTask.title}
                  </h3>
                  <p className="mt-1 text-slate-600">
                    {selectedTask.description || "No description"}
                  </p>
                </div>

                <p>
                  <strong>Area:</strong> {selectedTask.area?.name || "Not set"}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {selectedTask.status?.replace(/_/g, " ")}
                </p>
                <p>
                  <strong>Priority:</strong> {selectedTask.priority}
                </p>
                <p>
                  <strong>Teams:</strong>{" "}
                  {(selectedTask.teams ?? [])
                    .map((assignment) => assignment.team?.name)
                    .filter(Boolean)
                    .join(", ") || "Unassigned"}
                </p>
                <p>
                  <strong>Due date:</strong>{" "}
                  {selectedTask.dueDate
                    ? new Date(selectedTask.dueDate).toLocaleString()
                    : "Not set"}
                </p>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
