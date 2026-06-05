export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ahorr-E — Offers Service",
    version: "1.0.0",
    description: "Microservicio de ofertas y recomendaciones IA. Búsqueda en Falabella con cache local y recomendaciones generadas por Gemini Flash con grounding.",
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
      Offer: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string", example: "Zapatillas Running Nike Air" },
          originalPrice: { type: "number", example: 89990 },
          discountedPrice: { type: "number", example: 59990 },
          discountPercent: { type: "number", example: 33 },
          url: { type: "string", format: "uri" },
          imageUrl: { type: "string", format: "uri", nullable: true },
          store: { type: "string", example: "Falabella" },
          cachedAt: { type: "string", format: "date-time" },
        },
      },
      RecommendationInput: {
        type: "object",
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 1, maxLength: 200, example: "zapatillas para correr baratas" },
          userContext: { type: "string", maxLength: 500, nullable: true, example: "Presupuesto mensual de $50.000 en calzado" },
        },
      },
      Recommendation: {
        type: "object",
        properties: {
          summary: { type: "string", description: "Texto generado por Gemini con la recomendación" },
          offers: { type: "array", items: { $ref: "#/components/schemas/Offer" } },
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
                example: { status: "ok", service: "offers", timestamp: "2026-06-05T00:00:00.000Z" },
              },
            },
          },
        },
      },
    },
    "/offers/search": {
      get: {
        tags: ["Ofertas"],
        summary: "Buscar ofertas",
        description: "Busca ofertas en Falabella. Lee primero del cache local (BD); hace scraping live solo en miss o refresco programado (máx 24h).",
        parameters: [
          {
            name: "q",
            in: "query",
            required: true,
            description: "Término de búsqueda",
            schema: { type: "string", minLength: 1, maxLength: 200 },
            example: "zapatillas running",
          },
        ],
        responses: {
          200: {
            description: "Ofertas encontradas",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { type: "array", items: { $ref: "#/components/schemas/Offer" } } } },
                  ],
                },
              },
            },
          },
          400: { description: "Parámetro q faltante o vacío", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/recommendations": {
      post: {
        tags: ["Recomendaciones IA"],
        summary: "Generar recomendación de ahorro",
        description: "Envía las ofertas del scraper como contexto a Gemini Flash. No usa chat libre — el modelo recibe exclusivamente el payload del scraper (grounding RF3).",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/RecommendationInput" } } },
        },
        responses: {
          200: {
            description: "Recomendación generada",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/Recommendation" } } },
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
