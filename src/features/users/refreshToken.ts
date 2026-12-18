import { Schema, model } from 'mongoose';

const refreshTokenSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    //#region ChatGPT
    // Identify all refresh tokens created from the same login
    family: { type: String, required: true, index: true },

    // Record whether this token has already been exchanged
    usedAt: { type: Date, default: null },
    //#endregion ChatGPT

    // TTL index: MongoDB deletes the document automatically once this date passes
    expiresAt: { type: Date, required: true, expires: 0 },
  },

  { timestamps: true }
);

export const RefreshTokenModel = model('RefreshToken', refreshTokenSchema);
