import argon2 from 'argon2';
import { UserModel } from '../../features/users/users.model';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError, UserAlreadyExistsError, ValidationError } from '../apperrors/apperrors';
import crypto from 'node:crypto'
import { Types, mongo } from 'mongoose';
import { RefreshTokenModel } from '../../features/users/refreshToken';

// What we put inside the token. Remember: anyone can read the payload,
// so never put anything secret (like the password hash) in here.
export interface TokenPayload {
    sub: string;     // the user's _id
    email: string;
    name: string
}

export interface PublicUser {
    _id: string;
    name: string;
    email: string;
}

// What login and refresh hand back to the controller
export interface AuthTokens {
    accessToken: string;  // short-lived JWT, sent in the JSON body
    refreshToken: string; // long-lived random string, sent as an httpOnly cookie
}

export const REFRESH_TOKEN_MS = 7 * 24 * 60 * 60 * 1000;

// OWASP minimum settings for Argon2id: 19 MiB memory, 2 iterations, 1 thread
const hashOptions = {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
} as const;

export class AuthService {
    // SHA-256 (not Argon2) is fine here: the token is long and random, so there's
    // nothing to brute-force, and a fast hash lets us look it up directly.
    private hashRefreshToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    // Creates a new access token + refresh token pair and saves the refresh token.
    private async issueTokens(user: {
        _id: Types.ObjectId;
        email: string;
        name: string
    },
        family: string = crypto.randomUUID()
    ): Promise<AuthTokens> {
        // 32 random bytes: far too many possibilities to guess
        const refreshToken = crypto.randomBytes(32).toString('base64url');

        await RefreshTokenModel.create({
            tokenHash: this.hashRefreshToken(refreshToken),
            userId: user._id, family,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_MS),
            // expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        const accessToken = this.createToken({
            sub: user._id.toString(),
            email: user.email,
            name: user.name,
        });

        return { accessToken, refreshToken };
    }

    async register(name: string, email: string, password: string): Promise<PublicUser> {
        const passwordHash = await argon2.hash(password, hashOptions);
        try {
            const user = await UserModel.create({ name, email, passwordHash });
            // Build the response by hand so the hash never leaves the server
            return { _id: user._id.toString(), name: user.name, email: user.email };
        } catch (error) {
            //11000 = duplicate key, i.e. the unique index on email
            if (error instanceof mongo.MongoServerError && error.code === 11000) {
                throw new UserAlreadyExistsError();
            }
            throw error;
        }
    }

    createToken(payload: TokenPayload): string {
        return jwt.sign(payload, env.jwtSecret, {
            algorithm: 'HS256',
            expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
        });
    }

    verifyToken(token: string): TokenPayload {
        // Pin the algorithm so a token can't choose its own (e.g. "none")
        return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }) as TokenPayload;
    }

    // CODE FROM THE WORKSHEET
    // Swap a refresh token for a new access token AND a new refresh token.
    // The old refresh token is deleted, so each one can only be used once (rotation).
    // async refresh(refreshToken: string): Promise<AuthTokens> {

    //     const stored = await RefreshTokenModel.findOneAndDelete({
    //         tokenHash: this.hashRefreshToken(refreshToken),
    //     });

    //     // The TTL index removes expired tokens, but it only runs about once a minute,
    //     // so check the date ourselves as well.
    //     if (!stored || stored.expiresAt < new Date()) {
    //         throw new UnauthorizedError('Invalid or expired refresh token');
    //     }

    //     const user = await UserModel.findById(stored.userId);
    //     if (!user) throw new UnauthorizedError('User not found');

    //     return this.issueTokens(user);
    // }

    // Deleting the stored refresh token means it can never be used again,
    // even if someone copied the cookie.


    //#region chatGPT
    async refresh(refreshToken: string): Promise<AuthTokens> {
        const tokenHash = this.hashRefreshToken(refreshToken);

        // Claim a valid token and mark it as used
        const stored = await RefreshTokenModel.findOneAndUpdate(
            {
                tokenHash,
                usedAt: null,
                expiresAt: { $gt: new Date() }
            },
            { $set: { usedAt: new Date() } },
            { returnDocument: 'after' }
        );

        if (!stored) {
            const previous = await RefreshTokenModel.findOne({ tokenHash });

            // A previously used token has been presented again
            if (previous?.usedAt && previous.family) {
                await RefreshTokenModel.deleteMany({
                    family: previous.family
                });
            }

            throw new UnauthorizedError('Invalid or expired refresh token');
        }

        if (!stored.family) {
            throw new UnauthorizedError('Please log in again');
        }

        const user = await UserModel.findById(stored.userId);

        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        return this.issueTokens(user, stored.family);
    }

    async logout(refreshToken: string): Promise<void> {
        const stored = await RefreshTokenModel.findOne({
            tokenHash: this.hashRefreshToken(refreshToken)
        });

        if (!stored) return;

        if (stored.family) {
            await RefreshTokenModel.deleteMany({
                family: stored.family
            });
        } else {
            await RefreshTokenModel.deleteOne({ _id: stored._id });
        }
    }

    //#endregion chatGPT

    // async logout(refreshToken: string): Promise<void> {
    //     await RefreshTokenModel.deleteOne({ tokenHash: this.hashRefreshToken(refreshToken) });
    // }

    async logoutAll(userId: string): Promise<void> {
        await RefreshTokenModel.deleteMany({ userId });
    }

    async login(email: string, password: string): Promise<AuthTokens> {
        const user = await UserModel.findOne({ email }).select('+passwordHash');
        if (!user) {
            throw new UnauthorizedError("Invalid email or password");
        }
        const valid = await argon2.verify(user.passwordHash, password);
        if (!valid) throw new UnauthorizedError("Invalid email or password");
        // If we've raised the hash settings since this user registered,
        // re-hash now while we have their plain-text password.
        if (argon2.needsRehash(user.passwordHash, hashOptions)) {
            user.passwordHash = await argon2.hash(password, hashOptions);
            await user.save();
        }
        return this.issueTokens(user);
        //return this.createToken({ sub: user._id.toString(), email: user.email });
    }

    async getUserById(id: string): Promise<PublicUser> {
        const user = await UserModel.findById(id).lean();
        if (!user) throw new UnauthorizedError('User not found');
        return { _id: user._id.toString(), name: user.name, email: user.email };
    }

    async updateUser(id: string, name: string, email: string): Promise<PublicUser> {
        try {
            const user = await UserModel
                .findByIdAndUpdate(id, { name, email }, { returnDocument: 'after', runValidators: true }).lean();

            if (!user) {
                throw new UnauthorizedError('User not found');
            }
            return {
                _id: user._id.toString(), name: user.name, email: user.email
            };
        } catch (error) {
            if (error instanceof mongo.MongoServerError && error.code === 11000) {
                throw new UserAlreadyExistsError();
            }
            throw error;
        }
    }

    async updatePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
        const user = await UserModel.findById(id).select('+passwordHash');
        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        const passwordMatches = await argon2.verify(user.passwordHash, currentPassword);
        if (!passwordMatches) {
            throw new UnauthorizedError('Current password is incorrect');
        }

        if (newPassword === currentPassword) {
            throw new ValidationError('New password must be different from the current password')
        }

        user.passwordHash = await argon2.hash(newPassword, hashOptions);

        await user.save();
    }
}