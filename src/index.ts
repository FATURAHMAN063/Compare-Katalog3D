import { env } from "cloudflare:workers";

const CORS_HEADERS: Record<string, string> = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
	"Access-Control-Allow-Headers": "Range, If-None-Match, If-Modified-Since, Cache-Control",
	"Access-Control-Expose-Headers": "Content-Length, Content-Range, Content-Type, ETag, X-R2-Key",
	"Timing-Allow-Origin": "*",
};

export function normalizeModelKey(pathname: string): string | null {
	let decoded: string;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		return null;
	}

	if (decoded.includes("\0")) {
		return null;
	}
	const raw = decoded.replace(/^\/+/, "");
	const segments = raw.split("/");
	if (segments.some((s) => s === "" || s === "." || s === "..")) {
		return null;
	}
	if (segments[0]?.toLowerCase() !== "models" || segments.length < 2) {
		return null;
	}

	segments[0] = "models";

	// Deduplikasi tekstur glTF: /models/gltf/Texture/<file> -> models/Texture/<file>
	if (
		segments.length >= 4 &&
		segments[1]?.toLowerCase() === "gltf" &&
		segments[2]?.toLowerCase() === "texture"
	) {
		return ["models", "Texture", ...segments.slice(3)].join("/");
	}

	// Normalisasi case-sensitivity folder Linux/R2
	const sub = segments[1]?.toLowerCase() ?? "";
	if (sub === "texture") {
		segments[1] = "Texture";
	} else if (sub === "gltf") {
		segments[1] = "gltf";
	} else if (sub === "glb") {
		segments[1] = "glb";
	} else {
		const bgMatch = /^bingeo([2-6]?)$/i.exec(segments[1] ?? "");
		if (bgMatch) {
			segments[1] = `binGeo${bgMatch[1]}`;
		}
	}

	return segments.join("/");
}

export function inferContentType(key: string): string {
	const lower = key.toLowerCase();
	if (lower.endsWith(".x3d")) {
		return "model/x3d+xml; charset=utf-8";
	}
	if (lower.endsWith(".gltf")) {
		return "model/gltf+json; charset=utf-8";
	}
	if (lower.endsWith(".glb")) {
		return "model/gltf-binary";
	}
	if (/\.bin(\+\d+)?$/i.test(lower)) {
		return "application/octet-stream";
	}
	if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
		return "image/jpeg";
	}
	if (lower.endsWith(".png")) {
		return "image/png";
	}
	if (lower.endsWith(".webp")) {
		return "image/webp";
	}
	if (lower.endsWith(".ktx2")) {
		return "image/ktx2";
	}
	return "application/octet-stream";
}

function resolveCacheControl(request: Request, url: URL): string {
	if (url.searchParams.get("nocache") === "1") {
		return "no-store";
	}
	const reqCc = request.headers.get("cache-control")?.toLowerCase() ?? "";
	if (reqCc.includes("no-store") || reqCc.includes("no-cache")) {
		return "no-store";
	}
	// Kebijakan cache seragam untuk X3D, glTF, dan GLB agar komparasi adil
	return "public, max-age=3600";
}

function buildObjectHeaders(obj: R2Object, key: string, cacheControl: string): Headers {
	const headers = new Headers(CORS_HEADERS);
	obj.writeHttpMetadata(headers);
	headers.set("Content-Type", inferContentType(key));
	headers.set("Cache-Control", cacheControl);
	headers.set("ETag", obj.httpEtag);
	headers.set("Accept-Ranges", "bytes");
	headers.set("X-R2-Key", key);
	return headers;
}

function computeContentRange(
	range: R2Range | undefined,
	totalSize: number,
): { header: string; length: number } | null {
	if (!range) {
		return null;
	}
	if ("suffix" in range && typeof range.suffix === "number") {
		const len = Math.min(range.suffix, totalSize);
		const start = Math.max(0, totalSize - len);
		return { header: `bytes ${start}-${totalSize - 1}/${totalSize}`, length: len };
	}
	if ("offset" in range || "length" in range) {
		const start = range.offset ?? 0;
		const len = range.length ?? Math.max(0, totalSize - start);
		if (len <= 0 || start >= totalSize) {
			return null;
		}
		const end = Math.min(totalSize - 1, start + len - 1);
		return { header: `bytes ${start}-${end}/${totalSize}`, length: end - start + 1 };
	}
	return null;
}

export default {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);

		if (request.method === "OPTIONS") {
			return new Response(null, { status: 204, headers: CORS_HEADERS });
		}

		if (url.pathname === "/api/health") {
			return Response.json(
				{ status: "ok", service: "komparasi-3d-worker", bucket: "craftwood-3d-models" },
				{ headers: CORS_HEADERS },
			);
		}

		if (request.method !== "GET" && request.method !== "HEAD") {
			return Response.json(
				{ error: "Method not allowed" },
				{ status: 405, headers: { ...CORS_HEADERS, Allow: "GET, HEAD, OPTIONS" } },
			);
		}

		const key = normalizeModelKey(url.pathname);
		if (!key) {
			return Response.json({ error: "Not found" }, { status: 404, headers: CORS_HEADERS });
		}

		const cacheControl = resolveCacheControl(request, url);

		try {
			if (request.method === "HEAD") {
				const headObj = await env.MODELS_BUCKET.head(key);
				if (!headObj) {
					return Response.json(
						{ error: "Model asset not found", key },
						{ status: 404, headers: CORS_HEADERS },
					);
				}
				const headers = buildObjectHeaders(headObj, key, cacheControl);
				headers.set("Content-Length", String(headObj.size));
				return new Response(null, { status: 200, headers });
			}

			const hasRange = request.headers.has("range");
			let obj: R2Object | R2ObjectBody | null;
			try {
				obj = await env.MODELS_BUCKET.get(key, {
					range: request.headers,
					onlyIf: request.headers,
				});
			} catch (error) {
				if (error instanceof Error && error.message.endsWith("(10039)")) {
					const headObj = await env.MODELS_BUCKET.head(key);
					return new Response("Range Not Satisfiable", {
						status: 416,
						headers: {
							...CORS_HEADERS,
							"Content-Range": `bytes */${headObj?.size ?? 0}`,
						},
					});
				}
				throw error;
			}

			if (!obj) {
				return Response.json(
					{ error: "Model asset not found", key },
					{ status: 404, headers: CORS_HEADERS },
				);
			}

			const headers = buildObjectHeaders(obj, key, cacheControl);

			if (!("body" in obj) || !obj.body) {
				return new Response(null, { status: 304, headers });
			}

			if (hasRange) {
				const cr = computeContentRange(obj.range, obj.size);
				if (cr) {
					headers.set("Content-Range", cr.header);
					headers.set("Content-Length", String(cr.length));
					return new Response(obj.body, { status: 206, headers });
				}
			}

			headers.set("Content-Length", String(obj.size));
			return new Response(obj.body, { status: 200, headers });
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.error(
				JSON.stringify({ message: "r2_proxy_error", key, path: url.pathname, error: message }),
			);
			return Response.json(
				{ error: "Internal server error" },
				{ status: 500, headers: CORS_HEADERS },
			);
		}
	},
} satisfies ExportedHandler;
