import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { magicLink } from "better-auth/plugins/magic-link";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import * as schema from "#/db/schema";
import { env } from "#/env";
import { createEmail } from "#/integrations/email/email.server";
import { renderMagicLinkEmail } from "#/integrations/email/magic-link.server";
import { createOrganizationsDrizzleAdapter } from "#/integrations/organizations/adapter.server";
import { defineOrganizations } from "#/integrations/organizations/auth.server";
import { createBoundedOrganizationAuthDatabase } from "#/integrations/organizations/database.server";

const plugins = [] as ReturnType<
	typeof genericOAuth | typeof tanstackStartCookies | typeof magicLink
>[];

if (env.OIDC_DISCOVERY_URL && env.OIDC_CLIENT_ID && env.OIDC_CLIENT_SECRET) {
	plugins.push(
		genericOAuth({
			config: [
				{
					providerId: "oidc",
					name: "OpenID Connect",
					discoveryUrl: env.OIDC_DISCOVERY_URL,
					clientId: env.OIDC_CLIENT_ID,
					clientSecret: env.OIDC_CLIENT_SECRET,
					scopes: ["openid", "profile", "email"],
					pkce: true,
					requireIdTokenVerification: true,
				},
			],
		}),
	);
}

if (env.MAGIC_LINK_ENABLED === "true") {
	plugins.push(
		magicLink({
			storeToken: "hashed",
			expiresIn: 600,
			async sendMagicLink({ email, url }) {
				try {
					const result = await createEmail().sendEmail({
						to: [{ address: email }],
						...renderMagicLinkEmail({
							appName: "VoxelSpy PDM",
							url,
							appBaseUrl: env.APP_BASE_URL,
						}),
					});
					if (result.outcome !== "accepted")
						throw new Error("Delivery incomplete");
				} catch {
					throw new APIError("SERVICE_UNAVAILABLE", {
						message: "Email delivery is unavailable. Please try again later.",
					});
				}
			},
		}),
	);
}
plugins.push(tanstackStartCookies());

const organizations = defineOrganizations();
const boundedDatabase = createBoundedOrganizationAuthDatabase(
	env.DATABASE_URL,
	schema,
);
export const auth = betterAuth({
	appName: "VoxelSpy PDM",
	baseURL: env.APP_BASE_URL,
	secret: env.BETTER_AUTH_SECRET,
	database: createOrganizationsDrizzleAdapter(boundedDatabase.db),
	emailAndPassword: { enabled: false },
	socialProviders:
		env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
			? {
					github: {
						clientId: env.GITHUB_CLIENT_ID,
						clientSecret: env.GITHUB_CLIENT_SECRET,
					},
				}
			: {},
	account: {
		accountLinking: { enabled: true },
	},
	advanced: {
		useSecureCookies: new URL(env.APP_BASE_URL).protocol === "https:",
	},
	plugins: [...plugins, organizations.plugin],
	hooks: { before: organizations.before, after: organizations.after },
	onAPIError: organizations.onAPIError,
	logger: { disabled: true },
});
