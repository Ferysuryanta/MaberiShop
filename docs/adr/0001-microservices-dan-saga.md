# 1. Microservices dengan Saga terkoordinasi

- Status: diterima
- Tanggal: 2026-12-26

## Konteks

Maberi adalah proyek portofolio untuk menunjukkan kemampuan sistem terdistribusi.
Checkout melibatkan Order, Inventory, dan Payment, yang databasenya terpisah.

## Keputusan

Memakai lima service dengan database masing-masing. Order menjadi koordinator Saga,
dan service berkomunikasi lewat RabbitMQ dengan outbox dan idempotent consumer.

## Konsekuensi

- Alur checkout dapat dibaca dan diuji di satu tempat.
- Data antar service bisa berbeda sesaat, sehingga UI perlu status "sedang diproses".
- Lebih rumit daripada monolith. Untuk toko kecil sungguhan, monolith sudah cukup.
