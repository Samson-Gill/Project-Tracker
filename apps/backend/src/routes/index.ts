import { Router } from 'express';
import healthRoutes from './healthRoutes';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import projectRoutes from './projectRoutes';
import dashboardRoutes from './dashboardRoutes';
import { createVersionedRouter, getApiBasePath } from './apiRouter';

const router = Router();
const apiRouter = createVersionedRouter();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/projects', projectRoutes);
apiRouter.use('/dashboard', dashboardRoutes);

router.use('/health', healthRoutes);
router.use(getApiBasePath(), apiRouter);

export default router;
