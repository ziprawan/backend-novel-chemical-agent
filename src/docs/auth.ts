import { t } from "elysia";
import { buildResponseDocs } from "../utils/docs";

export class AuthRequest {
  static readonly POST_REGISTER_BODY = t.Object(
    {
      name: t.String({ minLength: 3, description: "Name of the new user", examples: ["John Doe"] }),
      email: t.String({ format: "email", description: "Email of the new user", examples: ["johndoe@example.com"] }),
      username: t.String({
        minLength: 3,
        maxLength: 32,
        description: "Username of the new user",
        examples: ["john_doe_123"],
      }),
      password: t.String({
        minLength: 8,
        maxLength: 32,
        description: "Plain text password of the new user",
        examples: ["pl41n-p445w0rd"],
      }),
    },
    { description: 'Body of user registration. Expecting "name", "email", "username", and "password" fields' }
  );

  static readonly POST_LOGIN_BODY = t.Object({
    username: t.String({
      minLength: 3,
      maxLength: 32,
      description: "Username or email of existing user",
      examples: ["john_doe", "johndoe@example.com"],
    }),
    password: t.String({
      minLength: 8,
      maxLength: 32,
      description: "Plain text password that associated with the user's email or username",
      examples: ["pl41n-p445w0rd"],
    }),
  });
}

export class AuthResponse {
  static readonly POST_REGISTER = buildResponseDocs((t) => ({
    201: t.Object({ message: t.String({ examples: ["Created"] }) }, { description: "Successful Registration" }),
    400: t.Object(
      { error: t.String({ examples: ["Username is already used", "Email is already used", "Username is invalid"] }) },
      { description: "Bad Request" }
    ),
  }));

  static readonly POST_LOGIN = buildResponseDocs((t) => ({
    200: t.Object(
      {
        user: t.Object(
          {
            id: t.Number(),
            name: t.String({ minLength: 3, description: "Name of the new user" }),
            email: t.String({ format: "email", description: "Email of the new user" }),
            username: t.String({ minLength: 3, maxLength: 32, description: "Username of the new user" }),
          },
          {
            description: "Body of user info.",
            examples: [
              {
                id: 123,
                name: "John Doe",
                email: "johndoe@example.com",
                username: "john_doe_123",
              },
            ],
          }
        ),
        token: t.String({ examples: ["JWT_TOKEN_HERE"] }),
      },
      { description: "Successful Login" }
    ),
    401: t.Object({ error: t.String({ examples: ["Wrong password"] }) }, { description: "Unauthorized" }),
    404: t.Object({ error: t.String({ examples: ["No username or email found"] }) }, { description: "Not Found" }),
  }));
}
