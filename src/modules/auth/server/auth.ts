import { betterAuth } from "better-auth";
import {drizzleAdapter} from "better-auth/adapters/drizzle"
import {db} from "@/db";
import * as authSchema from "@/modules/auth/schemas/auth";

export const auth = betterAuth({
  database:drizzleAdapter(db,{
    provider:"pg",
    schema:authSchema
  }),
  emailAndPassword:{
    enabled:true,
    minPasswordLength:8,
  },

});