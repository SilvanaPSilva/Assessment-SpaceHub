import { Router } from 'express';
import { HubsController } from './hub.controller';
import { authenticateKey } from '../../core/middleware/auth.middleware'; // Import the authentication middleware
import { logRequest } from '../../core/middleware/logging.middleware';  // Import the logging middleware
import { validate } from '../../core/middleware/validate.middleware';
import { createHubsZSchema, updateHubsZSchema, hubParamsSchema } from './hub.model';

const router = Router();
const hubsController = new HubsController();

router.post('/', authenticateKey, logRequest, validate(createHubsZSchema), hubsController.createHub);
router.put('/:id', authenticateKey, logRequest, validate(updateHubsZSchema), hubsController.updateHub);

router.get('/', hubsController.getHubs);

router.get('/:id', validate(hubParamsSchema), hubsController.getHubById);
router.delete('/:id', validate(hubParamsSchema), hubsController.deleteHub);

export default router; 