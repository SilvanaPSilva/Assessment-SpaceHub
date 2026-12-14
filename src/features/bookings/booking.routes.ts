import { Router } from 'express'; 
import { authenticateKey } from '../../core/middleware/auth.middleware'; // Import the authentication middleware
import { logRequest } from '../../core/middleware/logging.middleware'; // Import the logging middleware
import { validate } from '../../core/middleware/validate.middleware';
import { BookingController } from './booking.controller';
import { createBookingZSchema, updateBookingZSchema, bookingParamsSchema } from './booking.model';

const router = Router();
const bookingsController = new BookingController(); 

router.get('/', bookingsController.getBookings);

router.post('/', authenticateKey, logRequest, validate(createBookingZSchema), bookingsController.createBooking);
router.put('/:id', authenticateKey, logRequest, validate(updateBookingZSchema), bookingsController.updateBooking);

router.get('/:id', validate(bookingParamsSchema), bookingsController.getBookingById); 
router.delete('/:id', validate(bookingParamsSchema), bookingsController.deleteBooking); 

export default router; 


