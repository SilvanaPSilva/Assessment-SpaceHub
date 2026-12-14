import { createHubsZSchema } from "../../src/features/hubs/hub.model";

const validHub = {
    "roomNumber": 1,
    "capacity": "3-5",
    "equipment": ["Cable", "Projector"]
}

describe('Test Hub Validation', () => {
    it('Should pass for the following valid data', () => {
        expect(() => createHubsZSchema.parse(
           {body: validHub})).not.toThrow();
    });
    
    it('Should fail for a missing roomNumber', () => {
        expect(() => createHubsZSchema.parse(
            { body: {...validHub, "roomNumber": undefined} })).toThrow();
    });
    
    it('Should fail for the Room Number bigger than 4', () => {
        expect(() => createHubsZSchema.parse(
            { body: { ...validHub, "roomNumber": 11 }})).toThrow();
    });
    
    it('Should fail for the Room Number less than 1', () => {
        expect(() => createHubsZSchema.parse(
            {body: { ...validHub, "roomNumber": 0 }})).toThrow();
    });

    it('Should fail for an empty roomNumber ', () => {
        expect(() => createHubsZSchema.parse(
            {body: { ...validHub, "roomNumber": '' }})).toThrow();
    });
   
    it('Should fail for the missing capacity ', () => {
        expect(() => createHubsZSchema.parse(
           {body: { ...validHub, "capacity": undefined }})).toThrow();
    });   

    it('Should fail for an empty capacity', () => {
        expect(() => createHubsZSchema.parse(
           {body: { ...validHub, "capacity": '' }})).toThrow();
    });

    it('Should fail for the unparsaable equipment ', () => {
        expect(() => createHubsZSchema.parse(
           {body: { ...validHub, "equipment": 'equipment not avaliable' }})).toThrow();
    });

});
