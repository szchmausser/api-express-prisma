/* ============================================
   ENVIRONMENT VARIABLES VALIDATION
   ============================================ */

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"], {
      errorMap: () => ({
        message:
          "❌ NODE_ENV inválido.\n   📋 Valores permitidos: 'development', 'production', 'test'\n   💡 Ejemplo: NODE_ENV=\"development\"",
      }),
    })
    .default("development"),

  PORT: z.coerce
    .number({
      errorMap: () => ({
        message: "❌ PORT debe ser un número.\n   💡 Ejemplo: PORT=5001",
      }),
    })
    .int({
      message: "❌ PORT debe ser un número entero.\n   💡 Ejemplo: PORT=5001",
    })
    .min(1, {
      message: "❌ PORT debe ser mayor a 0.\n   💡 Ejemplo: PORT=5001",
    })
    .max(65535, {
      message:
        "❌ PORT debe ser menor a 65536 (rango válido: 1-65535).\n   💡 Ejemplo: PORT=5001",
    })
    .default(5001),

  DATABASE_URL: z
    .string({
      errorMap: () => ({
        message:
          '❌ DATABASE_URL es requerida.\n   💡 Ejemplo: DATABASE_URL="file:./dev.db"',
      }),
    })
    .min(1, {
      message:
        '❌ DATABASE_URL no puede estar vacía.\n   💡 Ejemplo: DATABASE_URL="file:./dev.db"',
    })
    .refine(
      (val) => {
        // Validate database URL formats
        const validPrefixes = [
          "file:",
          "postgresql://",
          "postgres://",
          "mysql://",
          "sqlite:",
        ];
        return validPrefixes.some((prefix) => val.startsWith(prefix));
      },
      {
        message:
          '❌ DATABASE_URL debe tener un formato válido.\n   📋 Formatos soportados: file:, postgresql://, mysql://, sqlite:\n   💡 Ejemplo: DATABASE_URL="file:./dev.db"',
      }
    )
    .default("file:./dev.db"),

  JWT_SECRET: z
    .string({
      errorMap: () => ({
        message:
          "❌ JWT_SECRET es requerido para firmar tokens.\n   ⚠️  Este valor es CRÍTICO para la seguridad.\n   💡 Genera uno seguro con: openssl rand -base64 32",
      }),
    })
    .min(1, {
      message:
        "❌ JWT_SECRET no puede estar vacío.\n   💡 Genera uno con: openssl rand -base64 32",
    })
    .min(32, {
      message:
        "❌ JWT_SECRET debe tener al menos 32 caracteres para ser seguro.\n   ⚠️  Secrets cortos son vulnerables a ataques de fuerza bruta.\n   💡 Genera uno con: openssl rand -base64 32",
    })
    .refine(
      (val) => {
        // Check if it's likely a secure random string (not "password123" or "secret")
        const weakSecrets = [
          "secret",
          "password",
          "123456",
          "test",
          "dev",
          "changeme",
        ];
        return !weakSecrets.some((weak) => val.toLowerCase().includes(weak));
      },
      {
        message:
          "❌ JWT_SECRET parece ser inseguro (contiene palabras comunes).\n   ⚠️  NO uses 'secret', 'password', '123456', etc.\n   💡 Genera uno aleatorio con: openssl rand -base64 32",
      }
    ),

  JWT_EXPIRES_IN: z
    .string({
      errorMap: () => ({
        message:
          '❌ JWT_EXPIRES_IN debe especificar la duración del token.\n   💡 Ejemplo: JWT_EXPIRES_IN="1h" (o "7d", "30m", etc.)',
      }),
    })
    .min(1, {
      message:
        '❌ JWT_EXPIRES_IN no puede estar vacío.\n   💡 Ejemplo: JWT_EXPIRES_IN="1h"',
    })
    .regex(/^\d+[smhd]$/, {
      message:
        '❌ JWT_EXPIRES_IN debe tener formato válido.\n   📋 Formato: [número][unidad]\n   📋 Unidades: s=segundos, m=minutos, h=horas, d=días\n   💡 Ejemplos: "1h", "7d", "30m", "3600s"',
    })
    .default("1h"),

  FRONTEND_URL: z
    .string({
      errorMap: () => ({
        message:
          '❌ FRONTEND_URL es requerida para configurar CORS.\n   💡 Ejemplo: FRONTEND_URL="http://localhost:3000"',
      }),
    })
    .min(1, {
      message:
        '❌ FRONTEND_URL no puede estar vacía.\n   💡 Ejemplo: FRONTEND_URL="http://localhost:3000"',
    })
    .url({
      message:
        '❌ FRONTEND_URL debe ser una URL válida.\n   📋 Debe incluir protocolo (http:// o https://)\n   💡 Ejemplo: FRONTEND_URL="http://localhost:3000"',
    })
    .refine(
      (val) => {
        // In production, require HTTPS
        try {
          const url = new URL(val);
          return (
            process.env.NODE_ENV !== "production" || url.protocol === "https:"
          );
        } catch {
          // If URL parsing fails, let the .url() validator handle it
          return true;
        }
      },
      {
        message:
          '❌ FRONTEND_URL debe usar HTTPS en producción.\n   ⚠️  HTTP no es seguro para producción.\n   💡 Ejemplo: FRONTEND_URL="https://myapp.com"',
      }
    ),
});

/**
 * Parse and validate environment variables.
 * If validation fails, display clear error messages and exit.
 */
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    // Check if it's a ZodError (using 'issues' property is more reliable than instanceof)
    if (error && error.issues && Array.isArray(error.issues)) {
      console.error("\n" + "=".repeat(70));
      console.error("  ⚠️  ERROR DE CONFIGURACIÓN EN VARIABLES DE ENTORNO");
      console.error("=".repeat(70) + "\n");

      error.issues.forEach((err, index) => {
        const field = err.path.join(".");
        console.error(`${index + 1}. Variable: ${field}`);
        console.error(`   ${err.message}\n`);
      });

      console.error("=".repeat(70));
      console.error("📝 Revisa tu archivo .env y corrige los errores arriba.");
      console.error("=".repeat(70) + "\n");

      process.exit(1);
    }

    // If it's not a ZodError, log the error and exit
    console.error("\n❌ Error inesperado al cargar configuración:\n");
    console.error(error);
    process.exit(1);
  }
}

export const env = validateEnv();
