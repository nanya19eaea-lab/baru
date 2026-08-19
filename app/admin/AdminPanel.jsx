"use client";

import { useEffect, useMemo, useState } from "react";
import "./admin.css";

const STATUS = ["pending", "processing", "completed", "cancelled"];

function money(value) {
  return "$" + Number(value || 0).toFixed(2);
}

export default function AdminPanel() {
  const [secret, setSecret] = useState("");
  const [inputSecret, setInputSecret] = useState("");
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("admin_secret");
    if (saved) setSecret(saved);
  }, []);

  async function loadOrders() {
    if (!secret) return;
    setLoading(true);

    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${secret}`
        }
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Gagal mengambil data.");

      setOrders(data);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!secret) return;

    loadOrders();
    const timer = setInterval(loadOrders, 5000);

    return () => clearInterval(timer);
  }, [secret]);

  function login(e) {
    e.preventDefault();

    if (!inputSecret.trim()) return;

    sessionStorage.setItem("admin_secret", inputSecret.trim());
    setSecret(inputSecret.trim());
    setInputSecret("");
  }

  function logout() {
    sessionStorage.removeItem("admin_secret");
    setSecret("");
    setOrders([]);
  }

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secret}`
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Gagal mengubah status.");

      setOrders(current =>
        current.map(order => order.id === id ? data : order)
      );

      if (selected?.id === id) setSelected(data);
    } catch (e) {
      setError(e.message);
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    return orders.filter(order => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      const matchesSearch =
        !q ||
        String(order.id).includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.product_name.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  const stats = {
    total: orders.length,
    pending: orders.filter(x => x.status === "pending").length,
    processing: orders.filter(x => x.status === "processing").length,
    completed: orders.filter(x => x.status === "completed").length,
    revenue: orders
      .filter(x => x.status !== "cancelled")
      .reduce((sum, x) => sum + Number(x.total || 0), 0)
  };

  if (!secret) {
    return (
      <main className="loginPage">
        <form className="loginCard" onSubmit={login}>
          <div className="logo">JC</div>
          <h1>Admin Panel</h1>
          <p>Masukkan ADMIN_SECRET untuk membuka dashboard.</p>
          <input
            type="password"
            placeholder="ADMIN_SECRET"
            value={inputSecret}
            onChange={e => setInputSecret(e.target.value)}
          />
          <button>Masuk ke Admin</button>
          {error && <div className="error">{error}</div>}
        </form>
      </main>
    );
  }

  return (
    <main className="adminPage">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">JC</div>
          <div>
            <strong>JECCGURLVAN</strong>
            <small>ORDER ADMIN</small>
          </div>
        </div>

        <nav>
          <a className="active">📦 Orders</a>
          <a>📊 Dashboard</a>
        </nav>

        <button className="logout" onClick={logout}>Keluar</button>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <h1>Orders</h1>
            <p>Pesanan dari website asli • sinkron otomatis setiap 5 detik</p>
          </div>
          <button onClick={loadOrders}>{loading ? "Memuat..." : "↻ Refresh"}</button>
        </header>

        {error && <div className="error">{error}</div>}

        <section className="stats">
          <div><span>Total Order</span><b>{stats.total}</b></div>
          <div><span>Pending</span><b>{stats.pending}</b></div>
          <div><span>Diproses</span><b>{stats.processing}</b></div>
          <div><span>Selesai</span><b>{stats.completed}</b></div>
          <div><span>Omzet</span><b>{money(stats.revenue)}</b></div>
        </section>

        <section className="panel">
          <div className="toolbar">
            <input
              placeholder="Cari ID, nama, telepon, produk..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">Semua status</option>
              {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="orders">
            {filtered.length === 0 ? (
              <div className="empty">Belum ada pesanan.</div>
            ) : filtered.map(order => (
              <article className="orderCard" key={order.id}>
                <div className="product">
                  {order.product_image
                    ? <img src={order.product_image} alt="" />
                    : <div className="noImage">🍽️</div>}
                  <div>
                    <strong>{order.product_name}</strong>
                    <small>Order #{order.id} • {new Date(order.created_at).toLocaleString("id-ID")}</small>
                  </div>
                </div>

                <div className="customer">
                  <b>{order.customer_name}</b>
                  <span>📱 {order.phone}</span>
                  <span>📍 {order.address}</span>
                </div>

                <div className="amount">
                  <span>{order.quantity} × {money(order.price)}</span>
                  <b>{money(order.total)}</b>
                </div>

                <div className="actions">
                  <select
                    value={order.status}
                    onChange={e => updateStatus(order.id, e.target.value)}
                  >
                    {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button className="detail" onClick={() => setSelected(order)}>
                    Detail
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>

      {selected && (
        <div className="modalBackdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modalClose" onClick={() => setSelected(null)}>×</button>
            {selected.product_image && <img className="heroProduct" src={selected.product_image} alt="" />}
            <h2>Order #{selected.id}</h2>
            <div className="detailGrid">
              <span>Pelanggan</span><b>{selected.customer_name}</b>
              <span>Telepon</span><b>{selected.phone}</b>
              <span>Alamat</span><b>{selected.address}</b>
              <span>Produk</span><b>{selected.product_name}</b>
              <span>Harga</span><b>{money(selected.price)}</b>
              <span>Jumlah</span><b>{selected.quantity}</b>
              <span>Total</span><b>{money(selected.total)}</b>
              <span>Status</span><b>{selected.status}</b>
              <span>Waktu</span><b>{new Date(selected.created_at).toLocaleString("id-ID")}</b>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
