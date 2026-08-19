export function isAuthorized(request) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return true;

  const authorization = request.headers.get("authorization") || "";
  return authorization === `Bearer ${secret}`;
}

export function unauthorized() {
  return Response.json(
    { error: "Admin tidak terautentikasi." },
    { status: 401 }
  );
}
