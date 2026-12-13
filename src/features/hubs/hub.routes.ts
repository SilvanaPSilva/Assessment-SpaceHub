import { Router } from 'express';
import { HubsController } from './hub.controller';
import { authenticateKey } from '../../core/middleware/auth.middleware'; // Import the authentication middleware
import { logRequest } from '../../core/middleware/logging.middleware';  // Import the logging middleware
import { validate } from '../../core/middleware/validate.middleware';
import { createHubsZSchema } from './hub.model';
import { updateHubsZSchema } from './hub.model';

const router = Router();
const hubsController = new HubsController();

router.post('/', authenticateKey, logRequest, validate(createHubsZSchema), hubsController.createHub);
router.get('/', hubsController.getHubs);
router.get('/:id', hubsController.getHubById);
router.put('/:id', authenticateKey, logRequest, validate(updateHubsZSchema), hubsController.updateHub);
router.delete('/:id', hubsController.deleteHub);

export default router; 