export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ahorr-E — Finance Service",
    version: "1.0.0",
    description: "Microservicio financiero. Gestiona presupuestos, categorías y transacciones del usuario.",
  },
  servers: [{ url: "/api/v1", description: "Base URL" }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Access token obtenido del Auth Service (/auth/login)",
      },
    },
    schemas: {
      ApiSuccess: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: { type: "object" },
        },
      },
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          errorCode: { type: "string" },
          details: { type: "object", nullable: true },
        },
      },
      CreateBudgetInput: {
        type: "object",
        required: ["name", "amount", "period", "startDate"],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 100, example: "Gastos del mes" },
          amount: { type: "number", minimum: 0.01, example: 150000 },
          categoryId: { type: "string", format: "uuid", nullable: true, example: "uuid-de-categoria" },
          period: { type: "string", enum: ["WEEKLY", "MONTHLY", "YEARLY"], example: "MONTHLY" },
          startDate: { type: "string", format: "date-time", example: "2026-06-01T00:00:00.000Z" },
          endDate: { type: "string", format: "date-time", nullable: true, example: "2026-06-30T23:59:59.000Z" },
        },
      },
      Budget: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          name: { type: "string" },
          amount: { type: "number" },
          period: { type: "string", enum: ["WEEKLY", "MONTHLY", "YEARLY"] },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time", nullable: true },
          categoryId: { type: "string", format: "uuid", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CreateCategoryInput: {
        type: "object",
        required: ["name", "type"],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 80, example: "Alimentación" },
          type: { type: "string", enum: ["INCOME", "EXPENSE"], example: "EXPENSE" },
          icon: { type: "string", maxLength: 10, nullable: true, example: "🍔" },
          color: { type: "string", pattern: "^#[0-9A-Fa-f]{6}$", nullable: true, example: "#FF5733" },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          name: { type: "string" },
          type: { type: "string", enum: ["INCOME", "EXPENSE"] },
          icon: { type: "string", nullable: true },
          color: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CreateTransactionInput: {
        type: "object",
        required: ["amount", "type"],
        properties: {
          amount: { type: "number", minimum: 0.01, example: 12500 },
          type: { type: "string", enum: ["INCOME", "EXPENSE"], example: "EXPENSE" },
          categoryId: { type: "string", format: "uuid", nullable: true },
          budgetId: { type: "string", format: "uuid", nullable: true },
          description: { type: "string", maxLength: 255, nullable: true, example: "Compra en supermercado" },
          date: { type: "string", format: "date-time", nullable: true, example: "2026-06-05T12:00:00.000Z" },
        },
      },
      Transaction: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          amount: { type: "number" },
          type: { type: "string", enum: ["INCOME", "EXPENSE"] },
          categoryId: { type: "string", format: "uuid", nullable: true },
          budgetId: { type: "string", format: "uuid", nullable: true },
          description: { type: "string", nullable: true },
          date: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  security: [{ BearerAuth: [] }],
  paths: {
    "/health": {
      get: {
        tags: ["Sistema"],
        summary: "Health check",
        security: [],
        responses: {
          200: {
            description: "Servicio operativo",
            content: {
              "application/json": {
                example: { status: "ok", service: "finance", timestamp: "2026-06-05T00:00:00.000Z" },
              },
            },
          },
        },
      },
    },
    "/budgets": {
      get: {
        tags: ["Presupuestos"],
        summary: "Listar presupuestos del usuario",
        responses: {
          200: {
            description: "Lista de presupuestos",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { type: "array", items: { $ref: "#/components/schemas/Budget" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
      post: {
        tags: ["Presupuestos"],
        summary: "Crear presupuesto",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateBudgetInput" } } },
        },
        responses: {
          201: {
            description: "Presupuesto creado",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/Budget" } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          422: { description: "Payload inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/categories": {
      get: {
        tags: ["Categorías"],
        summary: "Listar categorías del usuario",
        responses: {
          200: {
            description: "Lista de categorías",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { type: "array", items: { $ref: "#/components/schemas/Category" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
      post: {
        tags: ["Categorías"],
        summary: "Crear categoría",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateCategoryInput" } } },
        },
        responses: {
          201: {
            description: "Categoría creada",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/Category" } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          422: { description: "Payload inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/transactions": {
      get: {
        tags: ["Transacciones"],
        summary: "Listar transacciones del usuario",
        responses: {
          200: {
            description: "Lista de transacciones",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { type: "array", items: { $ref: "#/components/schemas/Transaction" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
      post: {
        tags: ["Transacciones"],
        summary: "Crear transacción",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreateTransactionInput" } } },
        },
        responses: {
          201: {
            description: "Transacción creada",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/Transaction" } } },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          422: { description: "Payload inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
  },
};
