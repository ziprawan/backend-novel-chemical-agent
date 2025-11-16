import { Migration } from "kysely";

export const InitMigration: Migration = {
  async up(db) {
    await db.schema
      .createTable("user")
      .ifNotExists()
      .$call((builder) =>
        builder
          .addColumn("id", "integer", (col) => col.primaryKey().notNull().autoIncrement())
          .addColumn("email", "text", (col) => col.notNull().unique())
          .addColumn("username", "text", (col) => col.notNull().unique())
          .addColumn("password", "text", (col) => col.notNull())
          .addColumn("name", "text", (col) => col.notNull())
      )
      .execute();
  },
  async down(db) {
    await db.schema.dropTable("user").ifExists().execute();
  },
};
