import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import { ColorModeSync } from "#/components/theme-selector";
import { initialColorModeScript } from "#/lib/color-mode";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "VoxelSpy PDM — Private revision review",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<head>
				<script>{initialColorModeScript()}</script>
				<HeadContent />
			</head>
			<body>
				<a className="skip-link" href="#main-content">
					Skip to content
				</a>
				<ColorModeSync />
				{children}

				<Scripts />
			</body>
		</html>
	);
}
