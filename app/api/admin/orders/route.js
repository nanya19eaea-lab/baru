import { sql } from "../../../../lib/db";
import { isAuthorized, unauthorized } from "../../../../lib/admin";

export async function GET(request) {
  if (!isAuthorized(request)) return unauthorized();

  try {
    const orders = await sql`
      SELECT *
      FROM orders
      ORDER BY created_at DESC;
    `;

    return Response.json(orders);
  } catch (error) {
    console.error("GET /api/admin/orders", error);
    return Response.json(
      { error: "Gagal mengambil pesanan." },
      { status: 500 }
    );
  }
}
