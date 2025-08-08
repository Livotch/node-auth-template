import { Error } from "./types";
import { Prisma } from "@prisma/client";
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

export function makeError(e: unknown | any, code?: number): Error {
	const error: Error = { status: code, message: e?.message ?? 'Unknown error' };

	if ( typeof(e) === 'string')
			return { status: code, message: e };
	
	if (e instanceof PrismaClientKnownRequestError) {
		/* P2002: "Unique constraint failed on the {constraint}" */
		if (e.code === 'P2002') {
			error.status = 400;

			if ( e.meta && (e.meta['target'] as Array<string>).length > 0 )
				error.message = `${ (e.meta['target'] as Array<string>)[0] } already used`;

			return error;
		}
	}

	console.debug(e);
	console.log(error)
	return error;
}