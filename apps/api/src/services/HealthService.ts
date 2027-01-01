import {prisma} from "../lib/prisma.js";

export async function checkDataBaseConnection (): Promise<void> {
   await prisma.$queryRaw`SELECT 1`;
};
