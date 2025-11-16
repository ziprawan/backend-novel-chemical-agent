/// Reference: https://sqlocal.dallashoffman.com/kysely/migrations
import { Migrator } from "kysely";
import { migrations } from "./migrations";
import { db } from ".";

export const migrator = new Migrator({
  db,
  provider: {
    async getMigrations() {
      return migrations;
    },
  },
});
