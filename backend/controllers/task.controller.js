
import * as taskService from '../services/task.service.js';

export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(
      req.body,
      req.user.id
    );

    res.status(201).json({
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllTasks(req, res, next) {
  try {
    const tasks = await taskService.getAllTasks(req.query);

    res.status(200).json({
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id);

    res.status(200).json({
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(
      req.params.id,
      req.body
    );

    res.status(200).json({
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskTeams(req, res, next) {
  try {
    const task = await taskService.updateTaskTeams(
      req.params.id,
      req.body.teamIds
    );

    res.status(200).json({
      message: 'Task teams updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const task = await taskService.updateTaskStatus(
      req.params.id,
      req.body.status,
      req.user
    );

    res.status(200).json({
      message: 'Task status updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
}
