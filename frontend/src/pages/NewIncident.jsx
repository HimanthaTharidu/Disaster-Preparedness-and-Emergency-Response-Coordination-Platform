import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { createIncident } from "../api/incidents.js";
import LocationPicker from "../components/LocationPicker.jsx";

// shortcut: fixed list. Load it from the API once the Hazard types page is built
const hazards = [
  "flood",
  "landslide",
  "cyclone",
  "tsunami",
  "drought",
  "lightning",
  "fire",
  "other",
];

const priorities = ["critical", "high", "medium", "low"];

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const controlStyles =
  "block min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 " +
  "text-base text-slate-800 placeholder:text-slate-500 outline-none transition " +
  "focus:border-[#293d64] focus:ring-2 focus:ring-[#293d64]/20";

function Field({ label, name, hint, as: Control = "input", ...props }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <Control
        id={name}
        name={name}
        required
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={controlStyles}
        {...props}
      />

      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

// Text that is only spaces becomes empty, so the required check catches it.
function trimOnBlur(event) {
  event.target.value = event.target.value.trim();
}

export default function NewIncident() {
  const navigate = useNavigate();

  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const fields = Object.fromEntries(new FormData(event.currentTarget));

    try {
      setSaving(true);
      setError("");

      const incident = await createIncident({
        ...fields,
        lat: Number(fields.lat),
        lng: Number(fields.lng),
        peopleAtRisk: Number(fields.peopleAtRisk),
      });

      navigate(`/incidents/${incident.id}`, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to save the incident.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <Link
        to="/incidents"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#293d64] hover:underline"
      >
        <ArrowLeft size={17} />
        Back to incidents
      </Link>

      <div>
        <h1 className="text-xl font-bold text-slate-800">New incident</h1>
        <p className="mt-1 text-sm text-slate-600">
          Fill in every field. The incident is saved as Reported until someone
          verifies it.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <fieldset
          disabled={saving}
          className="grid min-w-0 gap-6 disabled:opacity-60 lg:grid-cols-2 lg:gap-8"
        >
          <div className="space-y-4">
            <Field
              label="Title"
              name="title"
              maxLength={200}
              placeholder="Road blocked by floodwater"
              onBlur={trimOnBlur}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Hazard" name="hazard" as="select" defaultValue="">
                <option value="" disabled>
                  Select a hazard
                </option>
                {hazards.map((hazard) => (
                  <option key={hazard} value={hazard}>
                    {capitalize(hazard)}
                  </option>
                ))}
              </Field>

              <Field
                label="Priority"
                name="priority"
                as="select"
                defaultValue=""
              >
                <option value="" disabled>
                  Select a priority
                </option>
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {capitalize(priority)}
                  </option>
                ))}
              </Field>
            </div>

            <Field
              label="People at risk"
              name="peopleAtRisk"
              type="number"
              min="0"
              max="2147483647"
              step="1"
              hint="Enter 0 if nobody is in danger."
            />

            <Field
              label="Description"
              name="description"
              as="textarea"
              rows={5}
              placeholder="What happened, and what help is needed?"
              onBlur={trimOnBlur}
            />
          </div>

          <div className="space-y-4">
            <Field
              label="Place"
              name="place"
              maxLength={200}
              placeholder="Town or village"
              onBlur={trimOnBlur}
            />

            <div>
              <p className="mb-1.5 text-sm text-slate-600">
                Pick the location on the map, or type the coordinates.
              </p>
              <LocationPicker
                lat={lat}
                lng={lng}
                onPick={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field
                label="Latitude"
                name="lat"
                type="number"
                min="-90"
                max="90"
                step="any"
                value={lat}
                onChange={(event) => setLat(event.target.value)}
              />
              <Field
                label="Longitude"
                name="lng"
                type="number"
                min="-180"
                max="180"
                step="any"
                value={lng}
                onChange={(event) => setLng(event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="mt-5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to="/incidents"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#293d64] px-5 text-sm font-medium text-white transition hover:bg-[#203252] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293d64] disabled:cursor-wait disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save incident"}
          </button>
        </div>
      </form>
    </div>
  );
}
