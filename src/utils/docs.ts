import { t } from "elysia";
import { AnySchema } from "elysia/dist/types";

export function buildResponseDocs(
  other?: Record<number, AnySchema> | ((q: typeof t) => Record<number, AnySchema>)
): Record<number, AnySchema> {
  return {
    500: t.Object(
      { error: t.Optional(t.String({ examples: ["Internal Server Error"] })) },
      { description: "Internal Server Error" }
    ),
    ...(typeof other === "function" ? other(t) : other),
  };
}
