import { prisma } from "../../config/db.js";

export async function userSeeder() {
  console.log("--> Seeding Users...");
  
  // Aquí iría tu lógica, por ejemplo:
  // await prisma.user.create(...)

  console.log("--> Users seeded!");
}
