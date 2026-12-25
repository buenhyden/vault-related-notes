/**
 * Shared test fixtures and fake Qdrant transport for tests/application/.
 */
import assert from "node:assert/strict";

export const KEY = "read-only-key-123";
export const BASIC = "vault-search:pass-456";
export const DEFAULT_ENV = {
  VAULT_SEARCH_QDRANT_URL: "https://qdrant.example/",
  VAULT_SEARCH_QDRANT_BASIC_AUTH: BASIC,
  VAULT_RELATED_QDRANT_API_KEY: KEY,
  VAULT_SEARCH_QDRANT_API_KEY: "fake-write-key",
};

export function fakeSend(points, calls) {
  return async (request) => {
    calls.push(request);
    const body = JSON.parse(request.body);
    // Like Qdrant, only the vectors and payload fields that a request asks for come back.
    const pick = ({ vector, payload, ...p }) => ({
      ...p,
      ...(body.with_payload
        ? { payload: Object.fromEntries(Object.entries(payload).filter(([k]) => body.with_payload.includes(k))) }
        : {}),
      ...(body.with_vector ? { vector } : {}),
    });
    if (request.url.endsWith("/points/scroll")) {
      const own = points.filter((p) => p.payload.path === body.filter.must[0].match.value);
      return {
        status: 200,
        headers: { "content-type": "application/json" },
        json: { result: { points: own.map(pick) } },
      };
    }
    if (request.url.endsWith("/points")) {
      return {
        status: 200,
        headers: { "content-type": "application/json" },
        // Qdrant does not promise the order of the ids.
        json: { result: points.filter((p) => body.ids.includes(p.id)).reverse().map(pick) },
      };
    }
    // Only routes on the gateway's qdrant-api path list are used.
    assert.ok(request.url.endsWith("/points/query"));
    const skip = body.filter.must_not[0].match.value;
    const scored = points.filter((p) => p.payload.path !== skip).slice(0, body.limit);
    return {
      status: 200,
      headers: { "content-type": "application/json" },
      json: { result: { points: scored.map(pick) } },
    };
  };
}

export const point = (id, notePath, score, heading = "", vector = [1, 0]) => ({
  id,
  score,
  vector,
  payload: { path: notePath, title: notePath.split("/").pop(), heading, embed_contract: "c1" },
});
