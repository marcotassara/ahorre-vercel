import { describe, it, expect } from "vitest";
import { createCategorySchema } from "../validators";

describe("createCategorySchema", () => {
  const base = { name: "Alimentación", type: "EXPENSE" as const };

  it("acepta una categoría válida mínima", () => {
    expect(() => createCategorySchema.parse(base)).not.toThrow();
  });

  it("acepta type INCOME", () => {
    expect(() => createCategorySchema.parse({ ...base, type: "INCOME" })).not.toThrow();
  });

  it("acepta icon y color opcionales", () => {
    expect(() =>
      createCategorySchema.parse({ ...base, icon: "🍔", color: "#FF5733" })
    ).not.toThrow();
  });

  it("rechaza name vacío", () => {
    expect(() => createCategorySchema.parse({ ...base, name: "" })).toThrow();
  });

  it("rechaza name mayor a 80 caracteres", () => {
    expect(() => createCategorySchema.parse({ ...base, name: "a".repeat(81) })).toThrow();
  });

  it("rechaza type inválido", () => {
    expect(() => createCategorySchema.parse({ ...base, type: "GASTO" })).toThrow();
  });

  it("rechaza color con formato inválido", () => {
    expect(() => createCategorySchema.parse({ ...base, color: "rojo" })).toThrow();
  });

  it("acepta color en formato hexadecimal correcto", () => {
    expect(() => createCategorySchema.parse({ ...base, color: "#A1B2C3" })).not.toThrow();
  });

  it("rechaza icon mayor a 10 caracteres", () => {
    expect(() => createCategorySchema.parse({ ...base, icon: "a".repeat(11) })).toThrow();
  });

  it("rechaza campos extra (strict)", () => {
    expect(() => createCategorySchema.parse({ ...base, extra: "campo" })).toThrow();
  });
});
