
import "dotenv/config";
import prisma from "../lib/prisma";
import bcrypt from "bcryptjs";

async function resetAdminPassword() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Email or password missing");
  }

  if (
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error("Password must be 8-72 bytes");
  }

  const admin = await prisma.user.findUnique({
    where: { email },
  });

  if (!admin) {
    throw new Error("Admin account not found");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("Admin password reset successfully!");
  console.log("Email:", email);
  console.log("Role: ADMIN");
}

resetAdminPassword()
  .catch((error) => {
    console.error("Error:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
