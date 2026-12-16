
import * as skillsService from '../services/skills.service.js';

export async function getSkills(req, res) {
  res.json({ skills: await skillsService.getSkills() });
}

export async function createSkill(req, res) {
  res.status(201).json({
    skill: await skillsService.createSkill(req.body),
  });
}

export async function updateSkill(req, res) {
  res.json({
    skill: await skillsService.updateSkill(req.params.id, req.body),
  });
}
