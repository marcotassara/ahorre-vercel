import { describe, it, expect, vi, afterEach } from "vitest";
import { apiRequest, ApiError } from "../api";

afterEach(() => {
  vi.restoreAllMocks();
});

function mockFetch(status: number, body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })
  );
}

describe("apiRequest — respuestas exitosas", () => {
  it("retorna el campo data de la respuesta", async () => {
    mockFetch(200, { data: [{ id: 1 }] });
    const result = await apiRequest("finance", "/budgets");
    expect(result).toEqual([{ id: 1 }]);
  });

  it("construye la URL con el prefijo /api/v1", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: null }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("auth", "/auth/login", { method: "POST", body: {} });
    const calledUrl: string = spy.mock.calls[0][0] as string;
    expect(calledUrl).toContain("/api/v1/auth/login");
  });

  it("agrega Authorization header cuando se pasa token", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("finance", "/budgets", { token: "mi-token-jwt" });
    const headers = spy.mock.calls[0][1].headers as Record<string, string>;
    expect(headers["Authorization"]).toBe("Bearer mi-token-jwt");
  });

  it("no agrega Authorization header si no se pasa token", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("finance", "/budgets");
    const headers = spy.mock.calls[0][1].headers as Record<string, string>;
    expect(headers["Authorization"]).toBeUndefined();
  });

  it("envía Content-Type application/json siempre", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: null }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("auth", "/health");
    const headers = spy.mock.calls[0][1].headers as Record<string, string>;
    expect(headers["Content-Type"]).toBe("application/json");
  });

  it("serializa el body como JSON", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: {} }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("finance", "/budgets", { method: "POST", body: { name: "Test", amount: 100 } });
    const sentBody = spy.mock.calls[0][1].body as string;
    expect(JSON.parse(sentBody)).toEqual({ name: "Test", amount: 100 });
  });

  it("usa GET como método por defecto", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("finance", "/budgets");
    expect(spy.mock.calls[0][1].method).toBe("GET");
  });
});

describe("apiRequest — manejo de errores", () => {
  it("lanza ApiError cuando la respuesta no es ok", async () => {
    mockFetch(401, { message: "No autorizado", errorCode: "UNAUTHORIZED" });
    await expect(apiRequest("finance", "/budgets", { token: "bad" })).rejects.toBeInstanceOf(ApiError);
  });

  it("ApiError contiene el status HTTP correcto", async () => {
    mockFetch(404, { message: "No encontrado" });
    const err = await apiRequest("finance", "/budgets").catch((e) => e as ApiError);
    expect(err.status).toBe(404);
  });

  it("ApiError contiene el mensaje de la respuesta", async () => {
    mockFetch(422, { message: "Payload inválido" });
    const err = await apiRequest("finance", "/budgets", { method: "POST", body: {} }).catch((e) => e as ApiError);
    expect(err.message).toBe("Payload inválido");
  });

  it("ApiError contiene el errorCode de la respuesta", async () => {
    mockFetch(401, { message: "No autorizado", errorCode: "UNAUTHORIZED" });
    const err = await apiRequest("auth", "/auth/me").catch((e) => e as ApiError);
    expect(err.errorCode).toBe("UNAUTHORIZED");
  });

  it("usa mensaje fallback HTTP si la respuesta no tiene message", async () => {
    mockFetch(500, {});
    const err = await apiRequest("offers", "/health").catch((e) => e as ApiError);
    expect(err.message).toBe("HTTP 500");
  });

  it("ApiError tiene name ApiError", async () => {
    mockFetch(400, { message: "Bad request" });
    const err = await apiRequest("auth", "/auth/login", { method: "POST", body: {} }).catch((e) => e as ApiError);
    expect(err.name).toBe("ApiError");
  });
});

describe("apiRequest — rutas de microservicios", () => {
  it("apunta al microservicio auth correctamente", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: {} }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("auth", "/auth/me");
    expect((spy.mock.calls[0][0] as string)).toContain("auth");
  });

  it("apunta al microservicio offers correctamente", async () => {
    const spy = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    vi.stubGlobal("fetch", spy);
    await apiRequest("offers", "/offers/search?q=laptop");
    expect((spy.mock.calls[0][0] as string)).toContain("offers");
  });
});
