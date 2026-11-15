export { cn } from "cn";
import { z } from "zod";

export const isEmpty = (value: string | string[] | undefined) =>
  value == undefined ||
  (Array.isArray(value) ? value.length == 0 : value.trim().length == 0);

export const isValidEmail = (value: string) =>
  z.email().safeParse(value.trim()).success;
