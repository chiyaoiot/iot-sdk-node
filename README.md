# @chiyaoiot/iot-sdk-node

尺遥物联北向 OpenAPI 的 Node/TypeScript 客户端：用 **appID + secretKey** 自动换 Bearer token。

- **npm**：`@chiyaoiot/iot-sdk-node`
- **仓库**：[github.com/chiyaoiot/iot-sdk-node](https://github.com/chiyaoiot/iot-sdk-node)
- **Node**：≥ 18

## 官网与文档

| | 地址 |
|--|------|
| 开发者门户（官网） | [https://iot.migui.vip/portal/](https://iot.migui.vip/portal/) |
| 开发文档 | [https://iot.migui.vip/portal/docs/](https://iot.migui.vip/portal/docs/) |
| SDK 概览 | [SDK 多语言概览](https://iot.migui.vip/portal/docs/sdk/overview) |
| 本语言详解 | [Node.js SDK 详解](https://iot.migui.vip/portal/docs/sdk/node) |

## 多语言 SDK

| 语言 | 包 / 模块 | 仓库 |
|------|-----------|------|
| PHP | `chiyaoiot/iot-sdk-php` | [iot-sdk-php](https://github.com/chiyaoiot/iot-sdk-php) |
| Node.js | `@chiyaoiot/iot-sdk-node` | [iot-sdk-node](https://github.com/chiyaoiot/iot-sdk-node) |
| Python | `iot-sdk-python` | [iot-sdk-python](https://github.com/chiyaoiot/iot-sdk-python) |
| Java | `vip.migui.iot:iot-sdk-java` | [iot-sdk-java](https://github.com/chiyaoiot/iot-sdk-java) |
| Go | `github.com/chiyaoiot/iot-sdk-go` | [iot-sdk-go](https://github.com/chiyaoiot/iot-sdk-go) |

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
