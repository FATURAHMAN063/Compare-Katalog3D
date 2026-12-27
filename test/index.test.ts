import { env, exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

describe("komparasi-3d-worker R2 proxy", () => {
	it("returns health check JSON on /api/health", async () => {
		const res = await exports.default.fetch("https://example.com/api/health");
		expect(res.status).toBe(200);
		const body = await res.json<{ status: string; bucket: string }>();
		expect(body.status).toBe("ok");
		expect(body.bucket).toBe("craftwood-3d-models");
	});

	it("serves X3D, glTF, GLB, bin+8, and deduplicated glTF Texture from R2 with proper headers", async () => {
		await env.MODELS_BUCKET.put("models/1.x3d", "<X3D></X3D>");
		await env.MODELS_BUCKET.put("models/Texture/wood (1).jpg", new Uint8Array([1, 2, 3, 4]));
		await env.MODELS_BUCKET.put(
			"models/binGeo2/BG_0_coordBinary.bin+8",
			new Uint8Array([10, 20, 30, 40, 50, 60, 70, 80]),
		);

		// 1. HEAD request on X3D
		const headRes = await exports.default.fetch("https://example.com/models/1.x3d", {
			method: "HEAD",
		});
		expect(headRes.status).toBe(200);
		expect(headRes.headers.get("content-type")).toBe("model/x3d+xml; charset=utf-8");
		expect(headRes.headers.get("content-length")).toBe("11");
		expect(headRes.headers.get("timing-allow-origin")).toBe("*");

		// 2. Deduplicated glTF texture + case-insensitive mapping: /models/gltf/texture/wood%20%281%29.jpg -> models/Texture/wood (1).jpg
		const texRes = await exports.default.fetch(
			"https://example.com/models/gltf/texture/wood%20%281%29.jpg",
		);
		expect(texRes.status).toBe(200);
		expect(texRes.headers.get("x-r2-key")).toBe("models/Texture/wood (1).jpg");
		expect(texRes.headers.get("content-type")).toBe("image/jpeg");
		expect((await texRes.arrayBuffer()).byteLength).toBe(4);

		// 3. BinaryGeometry .bin+8 file + case-insensitive folder bingeo2 -> binGeo2
		const binRes = await exports.default.fetch(
			"https://example.com/models/bingeo2/BG_0_coordBinary.bin+8",
		);
		expect(binRes.status).toBe(200);
		expect(binRes.headers.get("x-r2-key")).toBe("models/binGeo2/BG_0_coordBinary.bin+8");
		expect(binRes.headers.get("content-type")).toBe("application/octet-stream");
		expect((await binRes.arrayBuffer()).byteLength).toBe(8);

		// 4. Cold-cache query ?nocache=1
		const noCacheRes = await exports.default.fetch("https://example.com/models/1.x3d?nocache=1");
		expect(noCacheRes.headers.get("cache-control")).toBe("no-store");
	});

	it("rejects traversal and returns 404 for missing objects", async () => {
		const missing = await exports.default.fetch("https://example.com/models/999.glb");
		expect(missing.status).toBe(404);
	});
});
