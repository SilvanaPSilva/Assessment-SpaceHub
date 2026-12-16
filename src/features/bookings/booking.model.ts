import { Schema, model } from 'mongoose';
import { z } from 'zod';


//Interface for Booking
export interface IBooking {
  customerName: string;
  hubId: string;
  checking: Date;
  checkout: Date;
  totalDays?: number;
  invoice?: number;
}

//Schema Mongoose
const bookingSchema = new Schema<IBooking>(
  {
    customerName: { type: String, required: true },
    hubId: { type: String, required: true, ref: 'Hub' },
    checking: { type: Date, required: true },
    checkout: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    invoice: { type: Number, required: false },
  },
  { timestamps: true }
);

export const bookingParamsSchema = z.object({
  params: z.object({
    id: z.string()
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId')
  })
})

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateBookingInput:
 *       type: object
 *       required:
 *         - customerName
 *         - hubId
 *         - checking
 *         - checkout
 *       properties:
 *         customerName:
 *            type: string            
 *            example: "Silvana"
 *         hubId:
 *            type: string
 *            description: ID of the hub being booked
 *         checking:
 *            type: string
 *            format: date
 *            example: "2026-11-01"
 *         checkout:
 *            type: string
 *            format: date
 *            example: "2026-11-03"         
 */
export const createBookingZSchema = z.object({
  body: z.object({
    customerName: z.string().trim().min(1, 'Customer name is required'),
    hubId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid hub ID'),
    checking: z.iso.date(),
    checkout: z.iso.date(),
  }),
});

/**
 * @openapi
 * components:
 *   schemas:
 *     UpdateBookingInput:
 *        type: object
 *        properties:
 *          customerName:
 *            type: string            
 *            example: "Silvana"
 *          hubId:
 *            type: string
 *            description: ID of the hub being booked
 *          checking:
 *            type: string
 *            format: date
 *            example: "2026-11-01"
 *          checkout:
 *            type: string
 *            format: date
 *            example: "2026-11-03"   
 */
export const updateBookingZSchema = z.object({
  params: bookingParamsSchema.shape.params,
  body: z.object({
    customerName: z.string().trim().min(1, 'Customer name is required').optional(),
    hubId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid hub ID').optional(), //chatGPT
    checking: z.iso.date().optional(),
    checkout: z.iso.date().optional(),
  }),
});

export const BookingModel = model<IBooking>('Booking', bookingSchema);
