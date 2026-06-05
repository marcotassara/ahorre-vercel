export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ahorr-E — Auth Service",
    version: "1.0.0",
    description: "Microservicio de autenticación. Gestiona registro, login y sesión de usuarios vía Supabase Auth.",
  },
  servers: [{ url: "/api/v1", description: "Base URL" }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Access token obtenido del endpoint /auth/login",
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
      SignupInput: {
        type: "object",
        required: ["email", "password", "fullName", "role"],
        properties: {
          email: { type: "string", format: "email", example: "marco@duocuc.cl" },
          password: { type: "string", minLength: 6, example: "secret123" },
          fullName: { type: "string", minLength: 2, maxLength: 120, example: "Marco Tassara" },
          role: { type: "string", enum: ["USER", "ADMIN"], example: "USER" },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "marco@duocuc.cl" },
          password: { type: "string", minLength: 1, example: "secret123" },
        },
      },
      AuthTokens: {
        type: "object",
        properties: {
          access_token: { type: "string" },
          refresh_token: { type: "string" },
          user: { type: "object" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Sistema"],
        summary: "Health check",
        responses: {
          200: {
            description: "Servicio operativo",
            content: {
              "application/json": {
                example: { status: "ok", service: "auth", timestamp: "2026-06-05T00:00:00.000Z" },
              },
            },
          },
        },
      },
    },
    "/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Registrar nuevo usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/SignupInput" } },
          },
        },
        responses: {
          201: {
            description: "Usuario creado",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/AuthTokens" } } },
                  ],
                },
              },
            },
          },
          409: { description: "Email ya registrado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          422: { description: "Payload inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } },
          },
        },
        responses: {
          200: {
            description: "Login exitoso",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    { properties: { data: { $ref: "#/components/schemas/AuthTokens" } } },
                  ],
                },
              },
            },
          },
          401: { description: "Credenciales incorrectas", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          422: { description: "Payload inválido", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Cerrar sesión",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Sesión cerrada", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiSuccess" } } } },
          401: { description: "Token inválido o expirado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Obtener usuario autenticado",
        security: [{ BearerAuth: [] }],
        responses: {
          200: {
            description: "Datos del usuario",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/ApiSuccess" },
                    {
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            userId: { type: "string", format: "uuid" },
                            email: { type: "string", format: "email" },
                            role: { type: "string" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "No autorizado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        },
      },
    },
  },
};
