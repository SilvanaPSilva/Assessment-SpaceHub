import { Schema, model } from 'mongoose';
import { z } from 'zod';


export interface IUser {
    name: string;
    email: string;
    passwordHash: string;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, lowercase: true, trim: true, unique: true },
        passwordHash: { type: String, required: true, select: false },
    },
    { timestamps: true }
);

/**
 * @openapi
 * components:
 *   schemas:
 *     RegisterInput:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           example: Una
 *         email:
 *           type: string
 *           example: una@example.com
 *         password:
 *           type: string
 *           example: difficult password
 *     LoginInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           example: una@example.com
 *         password:
 *           type: string
 *           example: difficult password
 *     PublicUser:
 *       type: object
 *       required:
 *         - _id
 *         - name
 *         - email
 *       properties:
 *         _id:
 *           type: string
 *           example: 6b1b87a75cfaf3dde5bc0353
 *         name:
 *           type: string
 *           example: Silvana
 *         email:
 *           type: string
 *           example: silvana@example.com 
 */
export const registerZSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        email: z.email().toLowerCase(),
        password: z.string().min(6).max(64),
    }),
});

export const loginZSchema = z.object({
    body: z.object({
        email: z.email().toLowerCase(),
        password: z.string().min(1).max(64),
    }),
});

export const updateUserZSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        email: z.email().toLowerCase(),
    }),
});

export const updatePasswordZSchema = z.object({
    body: z.object({
        currentPassword: z.string().min(1).max(64),
        newPassword: z.string().min(6).max(64),
    }),
});

export const UserModel = model<IUser>('User', userSchema);
