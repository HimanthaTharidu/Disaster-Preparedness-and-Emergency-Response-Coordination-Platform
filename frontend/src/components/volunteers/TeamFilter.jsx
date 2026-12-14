function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="block min-w-36">
      <span className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#203d63] focus:ring-2 focus:ring-[#203d63]/15"
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function TeamFilters({
  areas,
  skills,
  areaId,
  skillId,
  onAreaChange,
  onSkillChange,
  onAddTeam,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <FilterSelect
        label="Area"
        value={areaId}
        onChange={onAreaChange}
        options={areas}
      />

      <FilterSelect
        label="Skill"
        value={skillId}
        onChange={onSkillChange}
        options={skills}
      />

      <button
        type="button"
        onClick={onAddTeam}
        className="h-10 rounded-lg bg-[#203d63] px-4 text-sm font-semibold text-white hover:bg-[#172f4e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#203d63]"
      >
        Add team
      </button>
    </div>
  );
}