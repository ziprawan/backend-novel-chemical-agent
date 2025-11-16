import { Kysely } from "kysely";
import { IDatabase } from "./types";
import { BunSqliteDialect } from "kysely-bun-sqlite";
import Database from "bun:sqlite";

const db = new Kysely<IDatabase>({
  dialect: new BunSqliteDialect({
    database: new Database("db/data.db"),
  }),
});

export { db };
