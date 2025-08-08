import express, { Router, Request, Response } from "express";
import { prisma, PrismaTransactionClient } from "../common/prisma-client";
import { compareSync, hashSync } from 'bcrypt';
import crypto from 'crypto'
import { dateLessThanXMinutesAgo } from "../lib/utils";
import { sendEmailNodeMailer } from "../lib/email/email";
import { createUser, getUserByEmail, getUserById } from "../services/user.service";
import { generateTokens } from "../lib/auth";
import { addRefreshTokenToWhitelist, deleteRefreshTokenById, findRefreshToken, revokeTokens } from "../services/auth.service";
import { makeError } from "../common/error";
import { Error, HttpError } from "../common/types";
import { RequestBody } from "../common/express.types";
import { isAuthenticated } from "../middleware";
import { sendEmail } from "../lib/email/resend";
import * as fs from 'fs';


const router: Router = express.Router();

router.post('/signin', async (req: RequestBody<any>, res: Response<any | Error>) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new HttpError('You must provide an email and a password.', 400)
    }

    const users = await prisma.user.findMany();

    const existingUser = await getUserByEmail(email);

    if (!existingUser) {
      throw new HttpError('Invalid login credentials.', 403)
    }

    const validPassword = compareSync(password, existingUser.password);
    if (!validPassword) {
      throw new HttpError('Invalid login credentials.', 403)

    }

    const { accessToken, refreshToken } = generateTokens(existingUser);
    await addRefreshTokenToWhitelist({ refreshToken, userId: existingUser.id });

    res.json({
      accessToken,
      refreshToken,
    });

  } catch (exception: any) {
    console.log(exception)
    const error = makeError(exception, exception?.statusCode);
    res.status(error.status ?? 500).send(error);
  }
});

router.post('/signup', async (req: RequestBody<any>, res: Response<any | Error>): Promise<any> => {
  try {
    const { email, password } = req.body;
    const userCheck = await prisma.user.findUnique({ where: { email: email } });
    if (userCheck) {
      throw new HttpError('Could not create user.', 400)
    }

    const newUser = await createUser({ email, password: password });
    const { accessToken, refreshToken } = generateTokens(newUser);
    await addRefreshTokenToWhitelist({ refreshToken, userId: newUser.id });
    res.status(201).json({
      accessToken,
      refreshToken,
    });
  } catch (exception: any) {
    console.log(exception)
    const error = makeError(exception, exception?.statusCode);
    res.status(error.status ?? 500).send(error);
  }
});


router.post('/refresh', isAuthenticated, async (req: Request<any>, res: Response<any | Error>) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new HttpError('Missing refresh token.', 400)
    }
    const savedRefreshToken = await findRefreshToken(refreshToken);

    if (
      !savedRefreshToken
      || savedRefreshToken.revoked === true
      || Date.now() >= savedRefreshToken.expire_at.getTime()
    ) {
      throw new HttpError('Unauthorized', 401)
    }

    const user = await getUserById(savedRefreshToken.user_id);
    if (!user) {
      throw new HttpError('Unauthorized', 401)
    }

    await deleteRefreshTokenById(savedRefreshToken.id);
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    await addRefreshTokenToWhitelist({ refreshToken: newRefreshToken, userId: user.id });

    res.json({
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (exception: any) {
    console.log(exception)
    const error = makeError(exception, exception?.statusCode);
    res.status(error.status ?? 500).send(error);
  }
});

router.post('/password/forgotten', async (req: Request, res: Response<any | Error>): Promise<any> => {
  try {
    const { email } = req.body;
    const emailSentString = 'Reset password email has been sent.';
    const user = await prisma.user.findUnique({
      where: { email: email },
      include: { reset_token: true }
    });
    console.log(user)
    if (!user) {
      throw new HttpError('Could not reset password, please try again.', 500)

    }
    if (user.reset_token && user.reset_token?.hashed_token) {
      const currentDate = new Date();
      if (dateLessThanXMinutesAgo(currentDate, user.reset_token.created_at, 5)) {
        console.log(user?.reset_token)
        return res.status(200).send({
          message: emailSentString,
          link: `${process.env.BASE_URL ?? 'localhost:3000'}/?token=${user?.reset_token?.hashed_token}&id=${user.id}`
        });
      }
    }

    const generatedToken: string = crypto.randomBytes(32).toString("hex");
    const updatedTokenAndUser = await prisma.$transaction(async (tx: PrismaTransactionClient) => {
      let tokenRecord;
      let userRecord;
      if (user.reset_token_id) {
        tokenRecord = await tx.token.update({
          where: { id: user.reset_token_id },
          data: {
            hashed_token: generatedToken,
            user_id: user.id,
            expire_at: new Date(Date.now() + (5 * 60 * 1000)),
            revoked: false,
          }
        });
      } else {
        tokenRecord = await tx.token.create({
          data: {
            hashed_token: generatedToken,
            user_id: user.id,
            expire_at: new Date(Date.now() + (5 * 60 * 1000))
          }
        });
      }
      // Link token to user
      userRecord = await tx.user.update({
        include: { reset_token: true },
        where: { id: user.id },
        data: { reset_token_id: tokenRecord.id }
      });
      return { token: tokenRecord, user: userRecord }

    });

    const subject = fs.readFileSync(`./src/locales/${user?.locale ?? 'en'}.json`, 'utf-8');
    const subjectJSON = JSON.parse(subject)
    console.log(subjectJSON)
    
    const link = `${process.env.BASE_URL ?? 'localhost:3000'}/?token=${updatedTokenAndUser?.user?.reset_token?.hashed_token}&id=${user.id}`;
    // TODO intl backend
    await sendEmail(
      user.email,
      subjectJSON.email.subject.resetPassword,
      { link: link }
    );
    return res.status(200).send({
      message: emailSentString,
      //link: link
    });

  } catch (exception: any) {
    console.log(exception)
    const error = makeError(exception, exception?.statusCode);
    res.status(error.status ?? 500).send(error);
  }
});

router.post('/password/reset', async (req: Request, res: Response<any | Error>): Promise<any> => {
  try {
    console.log("AA")
    const { email, password, token } = req.body;
    const user = await prisma.user.findUnique({
      where: { email: email },
      include: { reset_token: true }
    });
    console.log("BB")
    if (!user) {
      throw new HttpError('User not found.', 500)
    } else if (!password || !token) {
      throw new HttpError('Missing fields.', 500)

    } else {
      console.log('aqui')
      if (user && user.reset_token && user.reset_token.hashed_token) {
        const now = new Date();
        console.log(dateLessThanXMinutesAgo(now, user.reset_token.updated_at, 60))
        if (dateLessThanXMinutesAgo(now, user.reset_token.updated_at, 60)) {
          console.log('CCCC')
          const encryptedPWD = hashSync(password.trim(), 12);
          const updatedUserWithNewPwd = await prisma.user.update({
            where: {
              id: user.id
            },
            data: {
              password: encryptedPWD,
              reset_token: undefined,
            }
          })
          console.log("DDD")
          await revokeTokens(user.id);
          console.log("EEEEE")
          return res.status(200).json({
            message: 'Password successfully reset.'
          })

          /*           
            TODO: uncomment if we want automated sign-in after reset
            return res.status(200).json({
              ...updatedUserWithNewPwd,
              token: token,
            });
            
          */
        }
      }
    }

  } catch (exception: any) {
    console.log(exception)
    const error = makeError(exception, exception?.statusCode);
    res.status(error.status ?? 500).send(error);
  }
});

export default router;