import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CookieOptions } from 'express';
import {UnauthorizedError} from '../apperrors/apperrors'

const REFRESH_COOKIE = 'refreshToken';

const refreshCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: false,  // https only in production
    sameSite: 'strict', // localhost:4200 -> localhost:3006 counts as same-site
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

// clearCookie needs the same options except for maxAge
const { maxAge, ...clearCookieOptions } = refreshCookieOptions;

const authService = new AuthService();
export class AuthController {
    /**
    * @openapi
    * /auth/register:
    *   post:
    *     summary: Register a new user
    *     tags:
    *       - Auth
    *     requestBody:
    *       required: true
    *       content:
    *         application/json:
    *           schema:
    *             $ref: '#/components/schemas/RegisterInput'
    *     responses:
    *       201:
    *         description: User created
    *       400:
    *         description: Validation failed
    *       409:
    *         description: User already exists
    *       500:
    *         description: Internal server error
    */
    register = async (req: Request, res: Response): Promise<void> => {
        const { name, email, password } = req.body;
        const user = await authService.register(name, email, password);

        res.status(201).json(user);
    };

    /**
    * @openapi
    * /auth/login:
    *   post:
    *     summary: Log in and receive a JWT
    *     tags:
    *       - Auth
    *     requestBody:
    *       required: true
    *       content:
    *         application/json:
    *           schema:
    *             $ref: '#/components/schemas/LoginInput'
    *     responses:
    *       200:
    *         description: Logged in, returns { token }
    *       400:
    *         description: Validation failed
    *       401:
    *         description: Invalid credentials
    *       500:
    *         description: Internal server error
    */
    login = async (req: Request, res: Response): Promise<void> => {

        const { email, password } = req.body;
        const { accessToken, refreshToken } = await authService.login(email, password);
        //const token = await authService.login(email, password);

        res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
        res.status(200).json({ token: accessToken });
    };

    /**
   * @openapi
   * /auth/me:
   *   get:
   *     summary: Get the logged-in user
   *     tags:
   *       - Auth
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: The authenticated user`s details
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/PublicUser'
   *       401:
   *         description: Missing, invalid or expired token
   */
    me = async (req: Request, res: Response): Promise<void> => {
        // req.user was set by authenticateJWT
        const user = await authService.getUserById(req.user!.sub);
        res.status(200).json(user);
    };

    /**
    * @openapi
    * /auth/me:
    *   put:
    *     summary: Update the authenticated user's name and email
    *     tags:
    *       - Auth  
    *     security:
    *       - BearerAuth: []  
    *     requestBody:
    *       required: true
    *       content:
    *         application/json:
    *           schema:
    *             type: object
    *             required:
    *               - name
    *               - email
    *             properties:
    *               name:
    *                 type: string
    *                 minLength: 1
    *               email:
    *                 type: string
    *                 format: email
    *     responses:
    *       200:
    *         description: User updated successfully           
    *       400:
    *         description: Validation failed
    *       401:
    *         description: Missing, invalid or expired token
    *       409:
    *         description: Email already in use
    *       500:
    *         description: Internal server error        
    */
    updateUser = async (req: Request, res: Response): Promise<void> => {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }

        const { name, email } = req.body;
        const user = await authService.updateUser(req.user.sub, name, email);
        res.status(200).json(user);
    }

    /**
    * @openapi
    * /auth/me/password:
    *   put:
    *     summary: Update the authenticated user's password
    *     tags:
    *       - Auth  
    *     security:
    *       - BearerAuth: []  
    *     requestBody:
    *       required: true
    *       content:
    *         application/json:
    *           schema:
    *             type: object
    *             required:
    *               - currentPassword
    *               - newPassword
    *             properties:
    *               currentPassword:
    *                 type: string
    *                 format: password
    *                 minLength: 1
    *                 maxLength: 64
    *               newPassword:
    *                 type: string
    *                 format: password
    *                 minLength: 6
    *                 maxLength: 64
    *     responses:
    *       200:
    *         description: Password updated successfully           
    *       400:
    *         description: Validation failed
    *       401:
    *         description: Missing, invalid or expired token, incorrect current password
    *       409:
    *         description: Email already in use
    *       500:
    *         description: Internal server error        
    */
    updatePassword = async (req: Request, res: Response): Promise<void> => {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }

        const { currentPassword, newPassword } = req.body;
        await authService.updatePassword(
            req.user.sub, currentPassword, newPassword
        )

        res.status(200).json({
            message: "Password updated successfully"
        });
    }

    /**
   * @openapi
   * /auth/refresh:
   *   post:
   *     summary: Get a new access token using the refreshToken cookie
   *     description: The refresh token is rotated, so a new cookie is set each time.
   *     tags:
   *       - Auth
   *     responses:
   *       200:
   *         description: Returns { token }
   *       401:
   *         description: Missing, invalid or expired refresh token
   */
    refresh = async (req: Request, res: Response): Promise<void> => {
        const oldToken = req.cookies?.[REFRESH_COOKIE];
        if (!oldToken) throw new UnauthorizedError('No refresh token');

        try {
            const { accessToken, refreshToken } = await authService.refresh(oldToken);

            res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
            res.status(200).json({ token: accessToken });
        } catch (error) {
            // The cookie is no good, so remove it before passing the error on
            res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
            throw error;
        }
    };

    /**
   * @openapi
   * /auth/logout:
   *   post:
   *     summary: Log out and revoke the refresh token
   *     tags:
   *       - Auth
   *     responses:
   *       204:
   *         description: Logged out (also succeeds if already logged out)
   */
    logout = async (req: Request, res: Response): Promise<void> => {
        const token = req.cookies?.[REFRESH_COOKIE];
        if (token) await authService.logout(token);

        res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
        res.sendStatus(204);
    };

    /**
   * @openapi
   * /auth/logout-all:
   *   post:
   *     summary: Log out the authenticated user from all devices
   *     tags:
   *       - Auth
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       204:
   *         description: All refresh tokens revoked and current cookie cleared
   *       401:
   *         description: Missing, invalid or expired access token
   *       500:
   *         description: Internal server error
   */
    logoutAll = async (req: Request, res: Response): Promise<void> => {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }

        await authService.logoutAll(req.user.sub);
        res.clearCookie(REFRESH_COOKIE, clearCookieOptions);
        res.sendStatus(204);
    };

}
