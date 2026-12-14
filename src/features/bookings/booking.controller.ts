import { Request, Response } from 'express';
import { BookingService } from './booking.service';

const bookingService = new BookingService();

//Reuseble helper
const getBookingById = (req: Request): string => {
    return Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
};

export class BookingController {
    //CREATE A BOOKING  
    /**
     * @openapi
     * /bookings:
     *   post:
     *     summary: Create a new Booking
     *     tags:
     *       - Bookings
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateBookingInput'
     *     responses:
     *       201:
     *         description: Booking Successfully created
     *       400:
     *         description: Invalid booking data or dates
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       401:
     *         description: Unauthorized - Missing or invalid API Key
     *       404:
     *         description: Hub not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/NotFoundErrorResponse'
     *       500:
     *         description: Internal server error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ServerErrorResponse'
     */
    createBooking = async (req: Request, res: Response): Promise<void> => {
        const newBooking = await bookingService.createBooking(req.body);

        res.status(201).json(newBooking);
    };
    //READ ALL BOOKINGS
    /**
    * @openapi
    * /bookings:
    *   get:
    *     summary: Retrieve all Bookings
    *     tags:
    *       - Bookings
    *     responses:
    *       200:
    *         description: Successfully retrieved Bookings
    *       500:
    *         description: Internal server error
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/ServerErrorResponse'
    */
    getBookings = async (_req: Request, res: Response): Promise<void> => {
        const bookings = await bookingService.getAllBooking();
        res.status(200).json(bookings);
    };

    //READ BOOKINGS BY ID
    /** 
   * @openapi
   * /bookings/{id}:
   *   get:
   *     summary: Get a Booking by Id
   *     tags:
   *       - Bookings
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string     
   *     responses:
   *       200:
   *         description: Booking found 
   *       400:
   *         description: Invalid booking ID
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'
   *       404:
   *         description: Booking not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/NotFoundErrorResponse'
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ServerErrorResponse'
   */
    getBookingById = async (req: Request, res: Response): Promise<void> => {
        const bookingId = getBookingById(req);
        const booking_By_Id = await bookingService.getBookingById(bookingId);

        res.status(200).json(booking_By_Id);
    };
    
    //UPDATE
    /** 
   * @openapi
   * /bookings/{id}:
   *   put:
   *     summary: Update an existing booking
   *     tags:
   *       - Bookings
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateBookingInput'
   *     responses:
   *       200:
   *         description: Successfully updated booking
   *       400:
   *         description: Invalid Booking ID, booking data or dates
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'
   *       401:
   *         description: Unauthorized - Missing or invalid API Key
   *       404:
   *         description: Booking or hub not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/NotFoundErrorResponse'
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ServerErrorResponse'
   */
    updateBooking = async (req: Request, res: Response): Promise<void> => {
        const bookingId = getBookingById(req); //Reusable helper - Line 91
        const updatedBooking = await bookingService.updateBookings(bookingId, req.body);

        res.status(200).json(updatedBooking);
    };

    //DELETE
    /**
    * @openapi
    * /bookings/{id}:
    *   delete:
    *     summary: Delete a Booking by ID
    *     tags:
    *       - Bookings
    *     parameters:
    *       - in: path
    *         name: id
    *         required: true
    *         schema:
    *           type: string
    *     responses:
    *       200:
    *         description: Booking deleted successfully
    *       400:
    *         description: Invalid Booking ID
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/ValidationErrorResponse'
    *       404:
    *         description: Booking not found
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/NotFoundErrorResponse'
    *       500:
    *         description: Internal server error
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/ServerErrorResponse'
    */
    deleteBooking = async (req: Request, res: Response): Promise<void> => {
        const bookingId = getBookingById(req); //Reusable helper - Line 91
        const deletedBooking = await bookingService.deleteBooking(bookingId);

        res.status(200).json({
            message: 'Booking deleted successfully',
            data: deletedBooking
        });
    };
} 