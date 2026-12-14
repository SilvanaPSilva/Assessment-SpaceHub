import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'SpaceHub',
            version: '1.0.0',
            description: 'REST API for managing Hubs and Bookings'
        },
        servers: [
            {
                url: "/api/v1",
            },
        ],
        components: {
            schemas: {
                ValidationErrorResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false
                        },
                        message: {
                            type: 'string',
                            example: false
                        },
                        errors: {
                            type: 'array',
                            item: {
                                type: 'object',
                                properties: {
                                    path: {
                                        type: 'array',
                                        items: {
                                            oneOf: [
                                                { type: 'string' },
                                                { type: 'integer' }
                                            ]
                                        }
                                    },
                                    message: {
                                        type: 'string'
                                    }
                                }
                            }
                        }

                    }
                },
                NotFoundErrorResponse: {
                    type: 'object',
                    properties: {
                        error: {
                            type: 'string',
                            example: 'NotFoundError'
                        },
                        message: {
                            type: 'string',
                            example: 'Hub Not Found'
                        },

                    }
                },
                ServerErrorResponse: {
                    type: 'object',
                    properties: {
                        error: {
                            type: 'string',
                            example: 'error'
                        },
                        message: {
                            type: 'string',
                            example: 'Server Error'
                        },

                    }
                }
            }
        },
    },
    apis: ['./src/features/**/*.controller.ts', './src/features/**/*.model.ts']
};

export const swaggerSpec = swaggerJSDoc(options);