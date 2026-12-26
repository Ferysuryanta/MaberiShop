# Maberi

E-commerce microservices: NestJS (ESM), Next.js, PostgreSQL, Redis, RabbitMQ.

## Aturan
- Kerjakan dengan TDD: tes gagal dulu, baru implementasi, lalu refactor.
- Setiap service hanya mengakses database miliknya.
- Susunan folder: domain, application, infrastructure, interface.
- `domain` tidak boleh mengimpor NestJS atau folder lain.
- Impor relatif memakai akhiran `.js`.
- Format error: `{ code, message, correlationId }`.
- Jangan membaca, menampilkan, atau meng-commit `.env`.
- Jangan commit atau push tanpa persetujuan saya.

## Perintah
- `pnpm test`, `pnpm test:e2e`, `pnpm build`
- `pnpm infra:up` (PostgreSQL di 127.0.0.1:5436)