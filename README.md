# @chiyaoiot/iot-sdk-node

尺遥物联北向 OpenAPI 的 Node/TypeScript 客户端：用 **appID + secretKey** 自动换 Bearer token。

- **npm**：`@chiyaoiot/iot-sdk-node`
- **仓库**：[github.com/chiyaoiot/iot-sdk-node](https://github.com/chiyaoiot/iot-sdk-node)
- **Node**：≥ 18

## 安装

```bash
npm install @chiyaoiot/iot-sdk-node
```

## 快速开始

```ts
import { GatewayClient, GatewayException } from '@chiyaoiot/iot-sdk-node'

const client = new GatewayClient(
  process.env.IOT_APP_ID || 'app_xxxxxxxx',
  process.env.IOT_SECRET_KEY || 'sk_xxxxxxxx',
  (process.env.IOT_ENDPOINT || 'https://iot.migui.vip/api/v1').replace(/\/$/, ''),
)

try {
  const page = await client.listDevices({ per_page: 20 })
  console.log('total', page.meta?.total ?? 0)
  for (const d of page.items) {
    console.log(d.device_key ?? d)
  }
} catch (e) {
  if (e instanceof GatewayException) {
    console.error(e.httpStatus, e.apiCode, e.message)
    process.exit(1)
  }
  throw e
}
```

```bash
export IOT_APP_ID=app_xxx
export IOT_SECRET_KEY=sk_xxx
export IOT_ENDPOINT=https://iot.migui.vip/api/v1
npm run example
```

## 文档

门户文档：[Node.js SDK 详解](https://iot.migui.vip/portal/docs/sdk/node)
