import { Context } from "hono";
import { ZodSchema, ZodError } from "zod";

export const validateSchema = (schema: ZodSchema) => {
  return async (c: Context, next: () => Promise<void>) => {
    try {
      const body = await c.req.json();
      const validatedData = schema.parse(body);
      c.set("validatedData", validatedData);
      await next();
    } catch (error) {
      if (error instanceof ZodError) {
        return c.json(
          {
            error: "Validation error",
            details: error.errors,
          },
          400
        );
      }
      return c.json({ error: "Invalid JSON" }, 400);
    }
  };
};
