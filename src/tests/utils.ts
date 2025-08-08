import { promisify } from 'util';
import { exec } from 'child_process';
import TestAgent from 'supertest/lib/agent';

export async function resetDatabase() {
	const command =  promisify(exec);

	await command("dotenv -e ./src/tests/.env -- npx prisma migrate reset --force");
}

export async function createTestUserStack(user: any, superTestAgent: TestAgent) {
	return (await superTestAgent.post("/auth/signup").send(user)).body;
}