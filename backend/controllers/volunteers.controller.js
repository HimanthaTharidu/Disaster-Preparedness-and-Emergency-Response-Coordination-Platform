
import * as volunteersService from '../services/volunteers.service.js';

export async function getMyProfile(req, res) {
  const profile = await volunteersService.getMyProfile(req.user.id);

  res.status(200).json({
    volunteer: profile,
  });
}


export async function updateMyAvailability(req, res) {
  const result = await volunteersService.updateMyAvailability(
    req.user.id,
    req.body.availability
  );

  res.status(200).json({
    message: 'Volunteer availability updated successfully',
    availability: result,
  });
}


export async function updateMyArea(req, res) {
  const result = await volunteersService.updateMyArea(
    req.user.id,
    req.body.areaId
  );

  res.status(200).json({
    message: 'Volunteer operational area updated successfully',
    area: result.area,
  });
}


export async function updateMySkills(req, res) {
  const skills = await volunteersService.updateMySkills(
    req.user.id,
    req.body.skillIds
  );

  res.status(200).json({
    message: 'Volunteer skills updated successfully',
    skills,
  });
}


export async function updateMyProfile(req, res) {
  const profile = await volunteersService.updateMyProfile(
    req.user.id,
    req.body
  );

  res.status(200).json({
    message: 'Volunteer profile updated successfully',
    profile,
  });
}

export async function deactivateMyAccount(req, res) {
  const result = await volunteersService.deactivateMyAccount(req.user.id);

  res.status(200).json({
    message: 'Volunteer account deactivated successfully',
    account: result,
  });
}

export async function getAllVolunteers(req, res) {
  const volunteers = await volunteersService.getAllVolunteers();
  res.status(200).json({ volunteers });
}