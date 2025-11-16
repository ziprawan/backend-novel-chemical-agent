import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { Elysia, InternalServerError, NotFoundError, ValidationError } from "elysia";
import { db } from "./db";
import { migrator } from "./db/migrate";
import { AuthRequest, AuthResponse } from "./docs/auth";
import { isUsernameValid } from "./utils/username";
import jwt from "@elysiajs/jwt";

migrator
  .migrateToLatest()
  .then(({ error, results }) => {
    results?.forEach((it) => {
      if (it.status === "Success") {
        console.info(`Migration ${it.migrationName} was executed successfully!`);
      } else if (it.status === "Error") {
        console.error(`Failed to execute migration ${it.migrationName}!`);
      } else {
        console.log(`Migration ${it.migrationName} is not executed!`);
      }
    });

    if (error) {
      console.error(`Failed to execute all migration(s)!`);
      console.error(error as any);
      console.error("Exiting...");
      console.error("Something went wrong when doing database migration!");
      console.error(error);
      throw new Error(`Process exited caused by failed migration`);
    }
  })
  .finally(() => console.log("migrator.migrateToLatest() successfully called!"));

const app = new Elysia();

app.use(openapi()).use(cors());

app.onError(async (c) => {
  console.log(c.error);
  if (c.error instanceof NotFoundError) {
    return c.status(404, { error: "Not found" });
  }
  if (c.error instanceof InternalServerError) {
    return c.status(500, { error: "Internal server error" });
  }
  if (c.error instanceof ValidationError) {
    return c.status(422, c.error.message);
  }

  return c.status(500, { error: "Internal server error" });
});

app.post(
  "/auth/register",
  async (c) => {
    const { username, password, name, email } = c.body;

    if (!isUsernameValid(username)) {
      return c.status(400, { error: "Username is invalid" });
    }

    const isTaken = await db
      .selectFrom("user")
      .select(["user.username", "user.email"])
      .where((w) => w.or([w("user.username", "=", username), w("user.email", "=", email)]))
      .execute();

    if (isTaken.length > 0) {
      const tipe = isTaken[0].username === username ? "Username" : "Email";
      return c.status(400, { error: `${tipe} is already taken` });
    }

    const hashed_password = await Bun.password.hash(password);

    const created = await db
      .insertInto("user")
      .values({
        email,
        name,
        username,
        password: hashed_password,
      })
      .execute();

    if (created[0].numInsertedOrUpdatedRows === 0n) {
      return c.status(500, { message: "Internal Server Error" });
    }

    return c.status(201, { message: "Created" });
  },
  {
    body: AuthRequest.POST_REGISTER_BODY,
    response: AuthResponse.POST_REGISTER,
  }
);

app.use(jwt({ name: "jwt", secret: process.env.JWT_SECRET ?? "NgodingKokPakeTemaHitam" })).post(
  "/auth/login",
  async (c) => {
    const { username, password } = c.body;

    const found = await db
      .selectFrom("user")
      .selectAll()
      .where((w) => w.or([w("user.username", "=", username), w("user.email", "=", username)]))
      .executeTakeFirst();

    if (found === undefined) {
      return c.status(404, { error: "Not Found" });
    }

    const password_verified = await Bun.password.verify(password, found.password);
    if (!password_verified) {
      return c.status(401, { error: "Given password is wrong" });
    }

    return c.status(200, {
      user: { name: found.name, username: found.username, email: found.email, id: found.id },
      token: await c.jwt.sign({ sub: String(found.id) }),
    });
  },
  {
    body: AuthRequest.POST_LOGIN_BODY,
    response: AuthResponse.POST_LOGIN,
  }
);

let PORT = parseInt(process.env.PORT ?? "8016");
if (isNaN(PORT)) {
  PORT = 8016;
}

console.log(`Running at port`, PORT);
app.listen(PORT);
