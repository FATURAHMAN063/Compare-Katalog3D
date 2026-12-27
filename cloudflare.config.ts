import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "komparasi-3d-worker",
		compatibilityDate: "2026-12-17",
		entrypoint,
		assets: {
			runWorkerFirst: ["/models/*", "/Models/*", "/api/*"],
		},
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		env: {
			MODELS_BUCKET: bindings.r2({ name: "craftwood-3d-models" }),
		},
	},
});
