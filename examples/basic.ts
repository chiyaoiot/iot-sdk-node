/**
 * M2 验收示例：仅配置 appID / secretKey / endpoint。
 *
 *   export IOT_APP_ID=app_xxx
 *   export IOT_SECRET_KEY=sk_xxx
 *   export IOT_ENDPOINT=https://iot.migui.vip/api/v1
 *   npm run example
 *   npx tsx examples/basic.ts --create-task=device_key
 */

import { GatewayClient, GatewayException } from "../src/index.js";

const appId = process.env.IOT_APP_ID ?? "";
const secretKey = process.env.IOT_SECRET_KEY ?? "";
const endpoint = process.env.IOT_ENDPOINT ?? "https://iot.migui.vip/api/v1";

if (!appId || !secretKey) {
  console.error("请设置环境变量 IOT_APP_ID、IOT_SECRET_KEY（可选 IOT_ENDPOINT）");
  process.exit(1);
}

const client = new GatewayClient(appId, secretKey, endpoint);

try {
  const products = await client.listProducts({ per_page: 5 });
  console.log(`products: ${products.items.length} (total=${products.meta.total ?? "?"})`);

  const devices = await client.listDevices({ per_page: 10 });
  console.log(`devices: ${devices.items.length} (total=${devices.meta.total ?? "?"})`);
  for (const d of devices.items as Array<Record<string, unknown>>) {
    console.log(
      `  - id=${d.id} key=${d.device_key} status=${d.device_status} ${d.online ? "online" : "offline"}`,
    );
  }

  const createArg = process.argv.find((a) => a.startsWith("--create-task="));
  if (createArg) {
    const deviceId = createArg.slice("--create-task=".length);
    const task = await client.createTask({
      device_id: deviceId,
      type: "COMMAND",
      service: "demo",
      command: { action: "ping", ts: Math.floor(Date.now() / 1000) },
      timeout: 30,
    });
    console.log("task created:", JSON.stringify(task));
  }
} catch (err) {
  if (err instanceof GatewayException) {
    console.error(
      `API error: [${err.name}] http=${err.httpStatus} code=${err.apiCode} ${err.message}`,
    );
    process.exit(2);
  }
  throw err;
}
