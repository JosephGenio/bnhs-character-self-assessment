const admins = require('../src/repositories/admins.repo');
const password = require('../src/utils/password');
const { pool } = require('../src/config/db');

function parseArgs() {
  const args = process.argv.slice(2);
  const result = {};
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--email') result.email = args[i + 1];
    if (args[i] === '--password') result.password = args[i + 1];
  }
  return result;
}

async function main() {
  const { email, password: plainPassword } = parseArgs();

  if (!email || !plainPassword) {
    console.error('Usage: npm run seed-admin -- --email <email> --password <password>');
    process.exitCode = 1;
    return;
  }

  const existing = await admins.findByEmail(email);
  if (existing) {
    console.error(`Admin with email ${email} already exists`);
    process.exitCode = 1;
    return;
  }

  const passwordHash = await password.hash(plainPassword);
  const admin = await admins.create({ email, passwordHash });
  console.log(`Created admin: ${admin.email} (id=${admin.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
