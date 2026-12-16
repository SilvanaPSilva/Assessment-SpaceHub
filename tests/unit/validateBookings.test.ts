import { createBookingZSchema } from "../../src/features/bookings/booking.model";

const validBooking = {
    customerName: "Maria",
    hubId: "507f1f77bcf86cd799439011",
    checking: "2026-11-01",
    checkout: "2026-11-04"
}

describe('Test Booking Validation', () => {
    it('Should pass for the following valid data', () => {
        expect(() => createBookingZSchema.parse(
            { body: validBooking })).not.toThrow();
    });

    it('Should fail for a missing date', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, "checking": undefined } })).toThrow();

        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, "checkout": undefined } })).toThrow();
    });

    it('Should fail for an invalid date format', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, checking: "01/11/2026" } })).toThrow();
    });

    it('Should fail for missing hubId', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, "hubId": undefined } })).toThrow();
    });

    it('Should fail for an empty hubId', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, "hubId": '' } })).toThrow();
    });

    it('Should fail for missing customerName', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, customerName: undefined } })).toThrow();
    });

    it('Should fail for an empty customerName', () => {
        expect(() => createBookingZSchema.parse(
            { body: { ...validBooking, customerName: '' } })).toThrow();
    });

});
