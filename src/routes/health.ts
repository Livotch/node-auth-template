import express, { Router, Request, Response } from "express";
import { prisma } from "../common/prisma-client";
import { Error } from "../common/types";
import { makeError } from "../common/error";
import { isAuthenticated } from "../middleware";

const router: Router = express.Router();
export default router;


router.get('/public', async (req: Request<any>, res: Response<any | Error>) => {
	try {
		
		res.status(201).send({
      message: 'Success: public health check.'
    });
	} catch (exception: any) {
		const error = makeError(exception, exception?.statusCode);
		res.status(error.status ?? 500).send(error);
	}
});

router.get('/private', isAuthenticated, async (req: Request<any>, res: Response<any | Error>) => {
	try {
		res.status(201).send({
      message: 'Success: private health check.'
    });
	} catch (exception: any) {
    console.log("socjijzeoij!: ", exception)
		const error = makeError(exception, exception?.statusCode);
		res.status(error.status ?? 500).json(error);
	}
});