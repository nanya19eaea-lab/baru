# JECCGURLVAN CAFFE — Original Index + Neon + Admin

Versi ini mempertahankan `index.html` asli. Saat pelanggan checkout, website:

1. mengambil foto/menu, nama, kategori, harga, qty, subtotal;
2. mengambil nama pelanggan, WhatsApp, tipe order, meja dan catatan;
3. menyimpan semuanya ke Neon melalui `/api/orders`;
4. mendapatkan Order ID;
5. baru membuka WhatsApp dengan detail order.

## Yang terlihat di Admin

Setiap pesanan menampilkan:

- Foto setiap menu
- Nama menu
- Kategori
- Harga satuan
- Jumlah / quantity
- Subtotal per menu
- Total order
- Nama pelanggan
- Nomor WhatsApp
- Dine-in / Takeaway
- Nomor meja
- Catatan
- Waktu order
- Order ID
- Status NEW / PROCESSING / READY / DONE / CANCELLED

Admin otomatis refresh setiap 5 detik.

## Struktur GitHub

```text
repository/
├── index.html
├── admin.html
├── package.json
├── schema.sql
├── vercel.json
├── .env.example
├── .gitignore
├── README.md
└── api/
    └── orders.js
```

## Neon

1. Buka Neon SQL Editor.
2. Jalankan seluruh `schema.sql`.
3. Salin connection string Neon.

## Vercel Environment Variables

Tambahkan:

```text
DATABASE_URL=connection-string-Neon-kamu
ADMIN_PASSWORD=password-admin-kamu
```

Jangan upload connection string ke GitHub.

## URL

Website:

```text
https://domain-kamu.vercel.app/
```

Admin:

```text
https://domain-kamu.vercel.app/admin.html
```

## Penting

Password admin di versi ini menggunakan `ADMIN_PASSWORD` di server dan sessionStorage di browser. Untuk operasional publik skala besar, sebaiknya nanti ditingkatkan ke authentication/role-based access.

## Urutan test

1. Deploy ke Vercel.
2. Buka website.
3. Tambahkan 1–2 menu.
4. Checkout.
5. Pastikan muncul Order ID.
6. WhatsApp tetap terbuka.
7. Buka `/admin.html`.
8. Masukkan password admin.
9. Pesanan harus muncul lengkap dengan **foto, harga, qty, subtotal dan total**.
10. Klik `Terima / Proses`, `Siap`, atau `Selesai`.
