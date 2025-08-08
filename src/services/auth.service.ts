
import { hashToken } from '../lib/auth'
import { prisma } from "../common/prisma-client";


// used when we create a refresh token.
// a refresh token is valid for 30 days
// that means that if a user is inactive for more than 30 days, he will be required to log in again
export async function addRefreshTokenToWhitelist({refreshToken, userId} : { refreshToken: string, userId: string }) {
  return await prisma.token.create({
    data: {
      hashed_token: hashToken(refreshToken),
      user_id: userId,
      expire_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
    },
  });
}

// used to check if the token sent by the client is in the database.
export async function findRefreshToken(token: string) {
  return await prisma.token.findUnique({
    where: {
      hashed_token: hashToken(token),
    },
  });
}

// soft delete tokens after usage.
export async function deleteRefreshTokenById(id: string) {
  return await prisma.token.update({
    where: {
      id,
    },
    data: {
      revoked: true,
    },
  });
}

export async function revokeTokens(userId: string) {
  return await prisma.token.updateMany({
    where: {
      user_id: userId,
    },
    data: {
      revoked: true,
    },
  });
}
