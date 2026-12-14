import express, { Application, Request, Response } from "express";
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';

import { swaggerSpec } from "./core/config/swagger";
import hubsRoutes from './features/hubs/hub.routes';
import bookingsRoutes from './features/bookings/booking.routes';
import { errorHandler } from "./core/middleware/error.middleware";

export const app: Application = express();
app.use(express.json());

app.use(cors({ 
    origin: 'http://localhost:4200',
    //credentials: true 
}));

//Routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/v1/hubs', hubsRoutes);
app.use('/api/v1/bookings', bookingsRoutes);


app.get("/ping", async (_req: Request, res: Response) => {
    res.json({
        message: "Welcome to SpaceHub"
    });
}); 

app.use(errorHandler)