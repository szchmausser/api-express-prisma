/**
 * Main Seeder Orchestrator
 * 
 * Este archivo actúa como el punto de entrada principal para el seeding.
 * A diferencia del comportamiento por defecto, aquí importamos y ejecutamos
 * seeders modulares específicos (ej. UserSeeder, MovieSeeder) para mantener
 * el orden y la limpieza, similar a como funciona en Laravel.
 */
import { prisma } from "../../config/db.js";
import { userSeeder } from "./UserSeeder";

async function main() {
  console.log("🌱 Starting Database Seed...");

  // Aquí llamas a tus seeders individuales en el orden que quieras
  await userSeeder();
  
  // await movieSeeder();
  // await roleSeeder();

  console.log("🌱 Database Seed Completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
