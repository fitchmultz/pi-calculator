import type { Plugin } from "@oxlint/plugins";

const plugin: Plugin = {
	meta: { name: "repo-policy" },
	rules: {
		"no-disable-directives": {
			create(context) {
				return {
					Program() {
						const { directives, problems } = context.sourceCode.getDisableDirectives();
						const location = problems[0]?.loc ?? directives[0]?.node.loc;
						if (location !== undefined) {
							// A directive must not be able to suppress this check itself.
							throw new Error(
								`${context.filename}:${location.start.line}: lint disable/enable directives require a recorded quality exception`,
							);
						}
					},
				};
			},
		},
	},
};

export default plugin;
