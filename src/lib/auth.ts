import * as jwt from 'jsonwebtoken';
import crypto from 'crypto'
import { user } from '../generated/prisma/client';

// Access token between should generally be 5 minutes - 15 minutes
export function generateAccessToken(user: user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_ACCESS_SECRET ?? '', {
    expiresIn: '6h',
  });
}

// Generate a random string as refreshToken
export function generateRefreshToken() {
 return crypto.randomBytes(32).toString('base64url');
}

export function generateTokens(user: user) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  return { accessToken, refreshToken };
}

export function hashToken(token: string) {
  return crypto.createHash('sha512').update(token).digest('hex');
}