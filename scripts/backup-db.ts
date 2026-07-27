import "dotenv/config";
import { existsSync, mkdirSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import Database from "better-sqlite3";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl?.startsWith("file:")) {
    throw new Error("DATABASE_URL must be a SQLite file URL.");
  }

  const configuredPath = databaseUrl.slice("file:".length);
  const databasePath = isAbsolute(configuredPath)
    ? configuredPath
    : resolve(process.cwd(), configuredPath);

  if (!existsSync(databasePath)) {
    throw new Error(`Database does not exist at ${databasePath}.`);
  }

  const backupDir = resolve(process.env.BACKUP_DIR ?? "./backups");
  mkdirSync(backupDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = resolve(backupDir, `dojobooks-${timestamp}.db`);
  const database = new Database(databasePath, { readonly: true });

  try {
    await database.backup(backupPath);
    console.log(`Database backup created: ${backupPath}`);
  } finally {
    database.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
