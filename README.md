# Maberi

Toko online berbasis Node.js microservices.

## Menjalankan

Butuh Node.js 22+, pnpm 10, dan Docker.

```bash
cp .env.example .env     # lalu ganti password di .env, termasuk di AUTH_DATABASE_URL
pnpm install
pnpm infra:up
pnpm --filter auth db:migrate
pnpm test
pnpm dev
```

| Aplikasi | Alamat |
| --- | --- |
| web | http://localhost:3000 |
| gateway | http://localhost:3001/health |
| auth | http://localhost:3002/health |
| catalog | http://localhost:3003/health |
| order | http://localhost:3004/health |
| inventory | http://localhost:3005/health |
| payment | http://localhost:3006/health |
| notification | http://localhost:3007/health |
| RabbitMQ | http://localhost:15672 |

Hentikan aplikasi dengan `Ctrl+C`, lalu database dan antrean dengan `pnpm infra:down`.

## Struktur

- `apps/`: web, gateway, dan service
- `packages/contracts/`: bentuk pesan antar service
- `infra/`: PostgreSQL, Redis, dan RabbitMQ
- `docs/adr/`: catatan keputusan arsitektur

Di Auth, Order, Inventory, dan Payment:

- `domain/`: aturan bisnis murni
- `application/`: use case dan Saga
- `infrastructure/`: database dan RabbitMQ
- `interface/`: controller dan consumer

## Status

Kerangka awal. Yang sudah ada: endpoint `/health`, register buyer di Auth
(`POST /v1/auth/register`), dan aturan reservasi stok di Inventory.
