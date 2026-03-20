const requiredVars = [
  "DATABASE_URL",
  "SESSION_SECRET",
  "SENSITIVE_DATA_ENCRYPTION_KEY",
];

const optionalVars = ["RESEND_API_KEY"];

const missingRequired = requiredVars.filter((name) => !process.env[name]);
const missingOptional = optionalVars.filter((name) => !process.env[name]);

if (missingRequired.length === 0) {
  console.log("Registration environment looks ready.");
} else {
  console.log("Missing required variables:");
  for (const variable of missingRequired) {
    console.log(`- ${variable}`);
  }
}

if (missingOptional.length > 0) {
  console.log("");
  console.log("Optional variables not set yet:");
  for (const variable of missingOptional) {
    console.log(`- ${variable}`);
  }
}

console.log("");
console.log("Expected next steps:");
console.log("1. Configure Railway Postgres credentials in .env.local");
console.log("2. Run prisma generate, prisma db push and prisma db seed");
console.log("3. Start Next.js and test signup/login");

process.exit(missingRequired.length === 0 ? 0 : 1);
