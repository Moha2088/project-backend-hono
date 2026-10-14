import { Hono } from "hono";
import { AppEnv } from "../../env";

export const organisationRouter = new Hono<AppEnv>()