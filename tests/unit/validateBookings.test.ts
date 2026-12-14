import { createBookingsZSchema } from "../../src/features/bookings/booking.model";

const validBooking = {
    hubId: "507f1f77bcf86cd799439011",
    checking: "2026-11-01",
    checkout: "2026-11-04"
}

describe('Test Booking Validation', () => {
    it('Should pass for the following valid data', () => {
        expect(() => createBookingsZSchema.parse(
            {body: validBooking})).not.toThrow();
    });

    it('Should fail for a missing date', () => {
        expect(() => createBookingsZSchema.parse(
           {body: { ...validBooking, "checking": undefined }})).toThrow();

        expect(() => createBookingsZSchema.parse(
            {body: { ...validBooking, "checkout": undefined }})).toThrow();
    });

    it('Should fail for an invalid date format', () => {
        expect(() => createBookingsZSchema.parse(
           {body: {...validBooking, checking: "01/11/2026" }})).toThrow();
    });

    it('Should fail for missing hubId', () => {
        expect(() => createBookingsZSchema.parse(
            {body: { ...validBooking, "hubId": undefined }})).toThrow();
    });

    it('Should fail for an empty hubId', () => {
        expect(() => createBookingsZSchema.parse(
           {body: { ...validBooking, "hubId": '' }})).toThrow();
    });

});
