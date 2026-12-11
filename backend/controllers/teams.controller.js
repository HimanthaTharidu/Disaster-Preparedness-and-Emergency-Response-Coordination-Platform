
import * as teamsService from '../services/teams.service.js';

export async function createTeam(req, res) {
  res.status(201).json({
    team: await teamsService.createTeam(req.body),
  });
}

export async function getAllTeams(req, res) {
  res.status(200).json({
    teams: await teamsService.getAllTeams(),
  });
}

export async function getTeamById(req, res) {
  res.status(200).json({
    team: await teamsService.getTeamById(req.params.id),
  });
}

export async function updateTeam(req, res) {
  res.status(200).json({
    team: await teamsService.updateTeam(req.params.id, req.body),
  });
}
export async function updateTeamMembers(req, res) {
  res.status(200).json({
    team: await teamsService.updateTeamMembers(
      req.params.id,
      req.body.memberIds
    ),
  });
}