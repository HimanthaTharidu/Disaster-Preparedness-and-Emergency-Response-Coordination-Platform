
import * as skills from '../repositories/skills.repository.js';
import { HttpError } from '../utils/httpError.js';

export async function getSkills() {
  return skills.findAllActive();
}

export async function createSkill(data) {
  try {
    return await skills.create(data);
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpError(409, 'A skill with this name already exists');
    }
    throw error;
  }
}

export async function updateSkill(id, data) {
  if (!(await skills.findById(id))) {
    throw new HttpError(404, 'Skill not found');
  }

  try {
    return await skills.update(id, data);
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpError(409, 'A skill with this name already exists');
    }
    throw error;
  }
}
