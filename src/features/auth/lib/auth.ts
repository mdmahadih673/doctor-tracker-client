import { betterAuth } from "better-auth";
import { APIError, addOAuthServerContext, createAuthMiddleware, getOAuthState } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { isAccountRole } from "@/features/auth/lib/roles";

const mongodbUrl = process.env.MONGODB_URL;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!mongodbUrl) throw new Error("MONGODB_URL is required to start authentication.");
if (!googleClientId || !googleClientSecret) {
    throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required to enable Google sign in.");
}

const client = new MongoClient(mongodbUrl);
const db = client.db("doctor-tracker");

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://doctor-tracker-client-eight.vercel.app",
    ],
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                input: true,
                returned: true,
            },
            phone: { type: "string", required: false, input: true, returned: true },
            specialization: { type: "string", required: false, input: true, returned: true },
            hospital: { type: "string", required: false, input: true, returned: true },
            condition: { type: "string", required: false, input: true, returned: true },
        },
    },
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),
    hooks: {
        before: createAuthMiddleware(async (context) => {
            if (context.path === "/sign-up/email") {
                const body = context.body as { role?: unknown } | undefined;
                if (!isAccountRole(body?.role)) {
                    throw new APIError("BAD_REQUEST", {
                        message: "Choose Patient or Doctor before creating your account.",
                    });
                }
            }

            if (context.path === "/sign-in/social") {
                const body = context.body as {
                    requestSignUp?: boolean;
                    additionalData?: { signupRole?: unknown };
                } | undefined;

                if (body?.requestSignUp) {
                    if (!isAccountRole(body.additionalData?.signupRole)) {
                        throw new APIError("BAD_REQUEST", {
                            message: "Choose Patient or Doctor before signing up with Google.",
                        });
                    }

                    await addOAuthServerContext({ signupRole: body.additionalData.signupRole });
                }
            }
        }),
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    if (isAccountRole(user.role)) return { data: user };

                    const oauthState = await getOAuthState();
                    const serverContext = oauthState?.serverContext as { signupRole?: unknown } | undefined;
                    if (!isAccountRole(serverContext?.signupRole)) {
                        throw new APIError("BAD_REQUEST", {
                            message: "Choose an account type on the sign up page before creating an account.",
                        });
                    }

                    return { data: { ...user, role: serverContext.signupRole } };
                },
            },
            update: {
                before: async (data, context) => {
                    if (data.role !== undefined && data.role !== context?.context.session?.user.role) {
                        throw new APIError("FORBIDDEN", {
                            message: "Your account type cannot be changed after signup.",
                        });
                    }

                    return { data };
                },
            },
        },
    },
});
