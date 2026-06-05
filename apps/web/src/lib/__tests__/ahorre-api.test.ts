import { describe, it, expect, vi, beforeEach } from "vitest";
import { financeApi, offersApi } from "../ahorre-api";

vi.mock("../api", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "../api";
const mockApiRequest = vi.mocked(apiRequest);

beforeEach(() => {
  mockApiRequest.mockClear();
  mockApiRequest.mockResolvedValue([]);
});

describe("financeApi.getBudgets", () => {
  it("llama a apiRequest con el servicio finance y ruta /budgets", async () => {
    await financeApi.getBudgets("token-abc");
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/budgets", { token: "token-abc" });
  });
});

describe("financeApi.createBudget", () => {
  it("llama a apiRequest con método POST y el payload correcto", async () => {
    const data = { name: "Comida", amount: 50000, period: "MONTHLY" as const, startDate: "2026-06-01T00:00:00.000Z" };
    await financeApi.createBudget("token-abc", data);
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/budgets", {
      method: "POST",
      body: data,
      token: "token-abc",
    });
  });
});

describe("financeApi.getTransactions", () => {
  it("llama a apiRequest con la ruta /transactions", async () => {
    await financeApi.getTransactions("token-abc");
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/transactions", { token: "token-abc" });
  });
});

describe("financeApi.createTransaction", () => {
  it("llama a apiRequest con método POST para EXPENSE", async () => {
    const data = { amount: 10000, type: "EXPENSE" as const, description: "Almuerzo" };
    await financeApi.createTransaction("token-abc", data);
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/transactions", {
      method: "POST",
      body: data,
      token: "token-abc",
    });
  });

  it("llama a apiRequest con método POST para INCOME", async () => {
    const data = { amount: 500000, type: "INCOME" as const };
    await financeApi.createTransaction("token-abc", data);
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/transactions", {
      method: "POST",
      body: data,
      token: "token-abc",
    });
  });
});

describe("financeApi.getCategories", () => {
  it("llama a apiRequest con la ruta /categories", async () => {
    await financeApi.getCategories("token-abc");
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/categories", { token: "token-abc" });
  });
});

describe("financeApi.createCategory", () => {
  it("llama a apiRequest con método POST y datos de categoría", async () => {
    const data = { name: "Transporte", type: "EXPENSE" as const, icon: "🚌", color: "#3B82F6" };
    await financeApi.createCategory("token-abc", data);
    expect(mockApiRequest).toHaveBeenCalledWith("finance", "/categories", {
      method: "POST",
      body: data,
      token: "token-abc",
    });
  });
});

describe("offersApi.searchOffers", () => {
  it("llama a apiRequest con la ruta correcta y query codificada", async () => {
    await offersApi.searchOffers("token-abc", "zapatillas running");
    expect(mockApiRequest).toHaveBeenCalledWith(
      "offers",
      "/offers/search?q=zapatillas%20running",
      { token: "token-abc" }
    );
  });

  it("codifica caracteres especiales en el query", async () => {
    await offersApi.searchOffers("token-abc", "tv & audio");
    const callPath = mockApiRequest.mock.calls[0][1] as string;
    expect(callPath).toContain(encodeURIComponent("tv & audio"));
  });
});

describe("offersApi.getRecommendations", () => {
  it("llama a apiRequest con método POST y el payload correcto", async () => {
    const data = { query: "notebook gamer", userContext: "Presupuesto $500.000" };
    await offersApi.getRecommendations("token-abc", data);
    expect(mockApiRequest).toHaveBeenCalledWith("offers", "/recommendations", {
      method: "POST",
      body: data,
      token: "token-abc",
    });
  });

  it("funciona sin userContext opcional", async () => {
    await offersApi.getRecommendations("token-abc", { query: "audífonos" });
    expect(mockApiRequest).toHaveBeenCalledWith("offers", "/recommendations", {
      method: "POST",
      body: { query: "audífonos" },
      token: "token-abc",
    });
  });
});
