import { Generated } from "kysely";

export interface UserTable {
  id: Generated<number>;
  name: string;
  email: string;
  username: string;
  password: string;
}

export interface IDatabase {
  user: UserTable;
}
