import type { Request, Response } from 'express';
import type {
  AddProjectMemberInput,
  CreateProjectInput,
  IdParamInput,
  ListProjectsQueryInput,
  ProjectMemberParamInput,
  UpdateProjectInput,
} from '@project-tracker/shared/validators';
import { asyncHandler } from '../middlewares/asyncHandler';
import { projectService } from '../services';
import { sendCreated, sendMessage, sendPaginated, sendSuccess } from '../utils/response';

export const listProjects = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListProjectsQueryInput;
  const result = await projectService.listProjects(query, req.user!.id, req.user!.role);

  sendPaginated(res, result);
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as CreateProjectInput;
  const project = await projectService.createProject(input, req.user!.id);

  sendCreated(res, project);
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const project = await projectService.getProjectById(id, req.user!.id, req.user!.role);

  sendSuccess(res, project);
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const input = req.body as UpdateProjectInput;
  const project = await projectService.updateProject(id, input, req.user!.id, req.user!.role);

  sendSuccess(res, project);
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;

  await projectService.deleteProject(id, req.user!.id, req.user!.role);

  sendMessage(res, 'Project deleted successfully');
});

export const listProjectMembers = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const members = await projectService.listMembers(id, req.user!.id, req.user!.role);

  sendSuccess(res, members);
});

export const addProjectMember = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as IdParamInput;
  const input = req.body as AddProjectMemberInput;
  const member = await projectService.addMember(id, input, req.user!.id, req.user!.role);

  sendCreated(res, member);
});

export const removeProjectMember = asyncHandler(async (req: Request, res: Response) => {
  const { id, userId } = req.params as ProjectMemberParamInput;

  await projectService.removeMember(id, userId, req.user!.id, req.user!.role);

  sendMessage(res, 'Project member removed successfully');
});
