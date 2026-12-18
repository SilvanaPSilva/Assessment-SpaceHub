import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../middleware/validate.middleware';
import { loginZSchema, registerZSchema, updateUserZSchema, updatePasswordZSchema } from '../../features/users/users.model';
import { authenticateJWT } from './auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/logout-all', authenticateJWT, authController.logoutAll);

router.post('/register', validate(registerZSchema), authController.register);
router.post('/login', validate(loginZSchema), authController.login);
router.get('/me', authenticateJWT, authController.me);
router.put('/me', authenticateJWT, validate(updateUserZSchema), authController.updateUser);
router.put('/me/password', authenticateJWT, validate(updatePasswordZSchema), authController.updatePassword);

export default router;

