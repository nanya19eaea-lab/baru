import { sql } from "../../../lib/db";

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      customer_name,
      phone,
      address,
      product_name,
      product_image = null,
      price,
      quantity = 1,
      total
    } = body;

    if (
      !customer_name ||
      !phone ||
      !address ||
      !product_name ||
      price === undefined
    ) {
      return Response.json(
        { error: "Data pesanan belum lengkap." },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    const unitPrice = Number(price);
    const orderTotal =
      total === undefined ? unitPrice * qty : Number(total);

    if (
      !Number.isInteger(qty) ||
      qty < 1 ||
      !Number.isFinite(unitPrice) ||
      !Number.isFinite(orderTotal)
    ) {
      return Response.json(
        { error: "Harga, jumlah, atau total tidak valid." },
        { status: 400 }
      );
    }

    const rows = await sql`
      INSERT INTO orders (
        customer_name,
        phone,
        address,
        product_name,
        product_image,
        price,
        quantity,
        total
      )
      VALUES (
        ${customer_name},
        ${phone},
        ${address},
        ${product_name},
        ${product_image},
        ${unitPrice},
        ${qty},
        ${orderTotal}
      )
      RETURNING *;
    `;

    return Response.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/orders", error);
    return Response.json(
      { error: "Gagal menyimpan pesanan ke database." },
      { status: 500 }
    );
  }
}
