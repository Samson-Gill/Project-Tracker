import { Router } from 'express';
import { loginSchema, registerSchema } from '@project-tracker/shared/validators';
import {
  getProfile,
  login,
  logout,
  refreshToken,
  register,
} from '../controllers/authController';
import { authenticate, validate } from '../middlewares';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);
router.post('/refresh', refreshToken);
router.get('/profile', authenticate, getProfile);

export default router;
