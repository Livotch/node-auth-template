import { prisma } from "../common/prisma-client";
import { hashSync } from 'bcrypt';
import { UserCreationPayload } from "../lib/types";


export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
}

export async function createUser(user: UserCreationPayload) {
  const password = hashSync(user.password.trim(), 12);
  const createdUser = await prisma.user.create({
    data: {
      email: user.email.trim(),
      password: password,
    }
  });

  return createdUser;
}

export async function getUserById(id: string) {
  return await prisma.user.findUnique({
    where: {
      id: id,
    },
  });
}
