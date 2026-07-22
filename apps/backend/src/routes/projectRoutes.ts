import { Router } from 'express';
import {
  addProjectMemberSchema,
  createProjectSchema,
  idParamSchema,
  listProjectsQuerySchema,
  projectMemberParamSchema,
  updateProjectSchema,
} from '@project-tracker/shared/validators';
import {
  addProjectMember,
  createProject,
  deleteProject,
  getProject,
  listProjectMembers,
  listProjects,
  removeProjectMember,
  updateProject,
} from '../controllers/projectController';
import { authenticate, validate } from '../middlewares';
import taskRoutes from './taskRoutes';

const router = Router();

router.get('/', authenticate, validate(listProjectsQuerySchema, 'query'), listProjects);
router.post('/', authenticate, validate(createProjectSchema), createProject);
router.get('/:id/members', authenticate, validate(idParamSchema, 'params'), listProjectMembers);
router.post(
  '/:id/members',
  authenticate,
  validate(idParamSchema, 'params'),
  validate(addProjectMemberSchema),
  addProjectMember,
);
router.delete(
  '/:id/members/:userId',
  authenticate,
  validate(projectMemberParamSchema, 'params'),
  removeProjectMember,
);
router.use('/:id/tasks', taskRoutes);
router.get('/:id', authenticate, validate(idParamSchema, 'params'), getProject);
router.put(
  '/:id',
  authenticate,
  validate(idParamSchema, 'params'),
  validate(updateProjectSchema),
  updateProject,
);
router.delete('/:id', authenticate, validate(idParamSchema, 'params'), deleteProject);

export default router;
