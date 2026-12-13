import { Router } from 'express'; 
import { authenticateKey } from '../../core/middleware/auth.middleware'; // Import the authentication middleware
import { logRequest } from '../../core/middleware/logging.middleware'; // Import the logging middleware
import { validate } from '../../core/middleware/validate.middleware';
import { BookingController } from './booking.controller';
import { createBookingsZSchema, updateBookingsZSchema } from './booking.model';

const router = Router();
const bookingsController = new BookingController(); 

router.post('/', authenticateKey, logRequest, validate(createBookingsZSchema), bookingsController.createBooking);
router.get('/', bookingsController.getBookings);
router.get('/:id', bookingsController.getBookingById); 
router.put('/:id', authenticateKey, logRequest, validate(updateBookingsZSchema), bookingsController.updateBooking);
router.delete('/:id', bookingsController.deleteBooking); 

export default router; 


