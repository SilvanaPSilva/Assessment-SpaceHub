import { Request, Response } from 'express';
import { HubService } from './hub.service';

const hubService = new HubService();

//Reuseble helper
const getHubId = (req: Request): string => {
    return Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
};

export class HubsController {
    //CREATE  
    /**
     * @openapi
     * /hubs:
     *   post:
     *     summary: Create a new hub
     *     tags:
     *       - Hubs
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateHubInput'
     *     responses:
     *       201:
     *         description: Successfully created hub
     *       400:
     *         description: Validation failed
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       401:
     *         description: Unauthorized - Missing or invalid API Key
     *       500:
     *         description: Internal server error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ServerErrorResponse'
     */
    createHub = async (req: Request, res: Response): Promise<void> => {
        const newHub = await hubService.createHub(req.body);

        res.status(201).json(newHub);
    };
    
    //READ ALL HUBS
    /**
    * @openapi
    * /hubs:
    *   get:
    *     summary: Retrive all Hubs
    *     tags:
    *       - Hubs
    *     responses:
    *       200:
    *         description: Successfully retrieved hubs
    *       500:
    *         description: Internal server error
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/ServerErrorResponse'
    */
    getHubs = async (_req: Request, res: Response): Promise<void> => {
        const hubs = await hubService.getAllHubs();

        res.status(200).json(hubs);
    };

    //READ ALL BY ID
    /** 
   * @openapi
   * /hubs/{id}:
   *   get:
   *     summary: Get a hub by Id
   *     tags:
   *       - Hubs
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string     
   *     responses:
   *       200:
   *         description: Hub found   
   *       400:
   *         description: Invalid Hub ID 
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'   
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
    getHubById = async (req: Request, res: Response): Promise<void> => {
        const hubId = getHubId(req);
        const hubById = await hubService.getHubById(hubId);

        res.status(200).json(hubById);
    };

    //UPDATE
    /** 
   * @openapi
   * /hubs/{id}:
   *   put:
   *     summary: Update an existing hub
   *     tags:
   *       - Hubs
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
   *             $ref: '#/components/schemas/UpdateHubInput'
   *     responses:
   *       200:
   *         description: Successfully updated hub
   *       400:
   *         description: Invalid Hub ID or body validation failed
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
    updateHub = async (req: Request, res: Response): Promise<void> => {
        const hubId = getHubId(req); //Reusable helper - Line 91
        const updatedHub = await hubService.updateHub(hubId, req.body);

        res.status(200).json(updatedHub);
    };

    //DELETE
    /**
    * @openapi
    * /hubs/{id}:
    *   delete:
    *     summary: Delete a hub by ID
    *     tags:
    *       - Hubs
    *     parameters:
    *       - in: path
    *         name: id
    *         required: true
    *         schema:
    *           type: string
    *     responses:
    *       200:
    *         description: Hub deleted successfully
    *       400:
    *         description: Invalid Hub ID
    *         content:
    *           application/json:
    *             schema:
    *               $ref: '#/components/schemas/ValidationErrorResponse'    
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
    deleteHub = async (req: Request, res: Response): Promise<void> => {
        const hubId = getHubId(req); //Reusable helper - Line 91
        const deletedHub = await hubService.deleteHub(hubId);

        res.status(200).json({
            message: 'Hub deleted successfully',
            data: deletedHub
        });
    };
} 