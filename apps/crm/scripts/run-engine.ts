/** Ejecuta el motor una vez (para cron del sistema o pm2): npm run engine:run */
import { getPool } from "@/db";
import { runEngine } from "@/lib/engine/run";

runEngine("script")
  .then(async (r) => {
    console.log(JSON.stringify(r));
    await getPool().end();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
