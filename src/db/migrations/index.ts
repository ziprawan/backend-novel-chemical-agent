import { Migration } from "kysely";
import { InitMigration } from "./init";

export const migrations: Record<string, Migration> = {
  init: InitMigration,
};
