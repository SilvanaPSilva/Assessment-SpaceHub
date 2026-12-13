import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'SpaceHub',
            version: '1.0.0',
            description: 'REST API for managing hubs and bookings'
        },
        servers: [
            {
                url: "/api/v1",
            },
        ],
    },    
    apis: ['./src/features/**/*.controller.ts', './src/features/**/*.model.ts']
};

export const swaggerSpec = swaggerJSDoc(options);