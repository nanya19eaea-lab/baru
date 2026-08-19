import { sql } from "../../../../../lib/db";
import { isAuthorized, unauthorized } from "../../../../../lib/admin";

export async function PATCH(request, { params }) {
  if (!isAuthorized(request)) return unauthorized();

  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return Response.json({ error: "ID pesanan tidak valid." }, { status: 400 });
  }

  try {
    const { status } = await request.json();
    const allowed = ["pending", "processing", "completed", "cancelled"];

    if (!allowed.includes(status)) {
      return Response.json({ error: "Status tidak valid." }, { status: 400 });
    }

    const rows = await sql`
      UPDATE orders
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *;
    `;

    if (!rows.length) {
      return Response.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    return Response.json(rows[0]);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Gagal mengubah status." }, { status: 500 });
  }
}
