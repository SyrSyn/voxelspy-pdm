import { createServerFn } from "@tanstack/react-start";

export const loadSignInOptions = createServerFn({ method: "GET" }).handler(
	async () => {
		const { env } = await import("#/env");
		return {
			magicLink: env.MAGIC_LINK_ENABLED === "true",
			capturedEmail:
				env.PDM_MAGIC_LINK_DELIVERY === "capture" ||
				(env.PDM_MAGIC_LINK_DELIVERY === undefined &&
					process.env.SMTP_HOST === "mailpit"),
			oidc: Boolean(
				env.OIDC_DISCOVERY_URL && env.OIDC_CLIENT_ID && env.OIDC_CLIENT_SECRET,
			),
			github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
		};
	},
);

export type SignInOptions = Awaited<ReturnType<typeof loadSignInOptions>>;
