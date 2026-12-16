import { useMemo, useState, useEffect } from "react";
import TeamFilters from "../components/volunteers/TeamFilter";
import TeamTable from "../components/volunteers/TeamTable";
import TeamDetailsPanel from "../components/volunteers/TeamDetailPanel";
import TeamFormModal from "../components/volunteers/TeamFormModel";
import AddVolunteerModal from "../components/volunteers/AddVolunteerModel.jsx";
import AssignTaskModal from "../components/volunteers/AssignTaskModal";
import { replaceTaskTeams } from "../api/tasks";
import { getTeams } from "../api/teams";
import { getAreas } from "../api/areas";
import { getSkills } from "../api/skills";
import { getVolunteers } from "../api/volunteer.js";
import { createTeam, updateTeamMembers } from "../api/teams.js";

export default function Volunteers() {
  const [teams, setTeams] = useState([]);
  const [areas, setAreas] = useState([]);
  const [skills, setSkills] = useState([]);
  const [areaId, setAreaId] = useState("");
  const [skillId, setSkillId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  const [savingTeam, setSavingTeam] = useState(false);
  const [teamFormError, setTeamFormError] = useState("");
  const [volunteers, setVolunteers] = useState([]);
  const [addVolunteerTeam, setAddVolunteerTeam] = useState(null);
  const [savingMembers, setSavingMembers] = useState(false);
  const [memberError, setMemberError] = useState("");
  const [assignTaskTeam, setAssignTaskTeam] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPageData() {
      setLoading(true);
      setError("");

      try {
        const [teamRows, areaRows, skillRows, volunteerRows] =
          await Promise.all([
            getTeams(),
            getAreas(),
            getSkills(),
            getVolunteers(),
          ]);

        if (cancelled) return;

        setTeams(teamRows);
        setAreas(areaRows);
        setSkills(skillRows);
        setVolunteers(volunteerRows);
        setSelectedId(teamRows[0]?.id || "");
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load volunteers and teams.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPageData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateTeam(teamData) {
    setSavingTeam(true);
    setTeamFormError("");

    try {
      const createdTeam = await createTeam(teamData);
      const updatedTeams = await getTeams();

      setTeams(updatedTeams);
      setSelectedId(createdTeam.id);
      setTeamFormOpen(false);
    } catch (error) {
      setTeamFormError(error.message || "Unable to create the team.");
    } finally {
      setSavingTeam(false);
    }
  }

  async function handleAddVolunteers(newVolunteerIds) {
    if (!addVolunteerTeam) return;

    setSavingMembers(true);
    setMemberError("");

    try {
      const existingIds = addVolunteerTeam.members.map(
        (membership) => membership.volunteerId || membership.volunteer.id,
      );

      const memberIds = [...new Set([...existingIds, ...newVolunteerIds])];

      await updateTeamMembers(addVolunteerTeam.id, memberIds);

      const updatedTeams = await getTeams();
      setTeams(updatedTeams);
      setSelectedId(addVolunteerTeam.id);
      setAddVolunteerTeam(null);
    } catch (error) {
      setMemberError(error.message || "Unable to add volunteers.");
    } finally {
      setSavingMembers(false);
    }
  }

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      const matchesArea = !areaId || team.areaId === areaId;

      const matchesSkill =
        !skillId ||
        team.members?.some((membership) =>
          membership.volunteer?.skills?.some(
            (item) => item.skillId === skillId || item.skill?.id === skillId,
          ),
        );

      return matchesArea && matchesSkill;
    });
  }, [teams, areaId, skillId]);

  async function handleAssignTeam(taskId, teamIds) {
    await replaceTaskTeams(taskId, teamIds);
    setAssignTaskTeam(null);
  }
  const selectedTeam =
    filteredTeams.find((team) => team.id === selectedId) ||
    filteredTeams[0] ||
    null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Volunteers and teams
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View response teams, their members, and skills.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <TeamFilters
        areas={areas}
        skills={skills}
        areaId={areaId}
        skillId={skillId}
        onAreaChange={setAreaId}
        onSkillChange={setSkillId}
        onAddTeam={() => {
          setTeamFormError("");
          setTeamFormOpen(true);
        }}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <TeamTable
          teams={filteredTeams}
          selectedId={selectedTeam?.id}
          onSelect={setSelectedId}
          loading={loading}
        />
        {!loading && (
          <TeamDetailsPanel
            team={selectedTeam}
            onAddVolunteer={(team) => {
              setMemberError("");
              setAddVolunteerTeam(team);
            }}
            onAssignTask={(team) => setAssignTaskTeam(team)}
          />
        )}
      </div>

      <TeamFormModal
        open={teamFormOpen}
        areas={areas}
        volunteers={volunteers}
        saving={savingTeam}
        error={teamFormError}
        onClose={() => setTeamFormOpen(false)}
        onSave={handleCreateTeam}
      />

      <AddVolunteerModal
        team={addVolunteerTeam}
        volunteers={volunteers}
        saving={savingMembers}
        error={memberError}
        onClose={() => setAddVolunteerTeam(null)}
        onSave={handleAddVolunteers}
      />

      <AssignTaskModal
        team={assignTaskTeam}
        onClose={() => setAssignTaskTeam(null)}
        onSave={handleAssignTeam}
      />
    </div>
  );
}
