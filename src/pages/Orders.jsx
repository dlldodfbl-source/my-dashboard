import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Chart from "chart.js/auto";
import { FaClipboardList, FaMoneyBillWave, FaHourglassHalf, FaTimesCircle, FaChartLine } from "react-icons/fa";
import {
  FaDownload,
  FaSyncAlt,
  FaPlus,
  FaEye,
  FaFileCsv,
} from "react-icons/fa";
import "./Orders.css";

export default function Orders() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Filters & UI state
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState("all"); // today / week / month / all
  const [statusFilter, setStatusFilter] = useState("all"); // all / Paid / Pending / Canceled / Refunded
  const [paymentFilter, setPaymentFilter] = useState("all"); // all / Cash / Credit / PayPal
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Modal
  const [openModal, setOpenModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Fake/mock data (replace with API later)
  const allOrders = useMemo(
    () => [
      { id: "#ORD-1001", customer: "John Doe", email: "john@example.com", date: "2025-11-06", amount: 250, payment: "Credit", status: "Delivered", items: [{ name: "Laptop", price: 200, qty: 1 }, { name: "Mouse", price: 50, qty: 1 }], address: "Cairo, Egypt" },
      { id: "#ORD-1002", customer: "Sara Ali", email: "sara@mail.com", date: "2025-11-05", amount: 120, payment: "Cash", status: "Pending", items: [{ name: "Keyboard", price: 120, qty: 1 }], address: "Giza, Egypt" },
      { id: "#ORD-1003", customer: "Ali Kamal", email: "ali@mail.com", date: "2025-11-04", amount: 310, payment: "PayPal", status: "Paid", items: [{ name: "Monitor", price: 310, qty: 1 }], address: "Alexandria, Egypt" },
      { id: "#ORD-1004", customer: "Mona Hassan", email: "mona@mail.com", date: "2025-10-29", amount: 480, payment: "Credit", status: "Canceled", items: [{ name: "Phone", price: 480, qty: 1 }], address: "Luxor, Egypt" },
      { id: "#ORD-1005", customer: "Omar Salah", email: "omar@mail.com", date: "2025-10-20", amount: 75, payment: "Cash", status: "Paid", items: [{ name: "Headphones", price: 75, qty: 1 }], address: "Aswan, Egypt" },
      { id: "#ORD-1006", customer: "Laila Noor", email: "laila@mail.com", date: "2025-09-11", amount: 220, payment: "Credit", status: "Refunded", items: [{ name: "Tablet", price: 220, qty: 1 }], address: "Cairo, Egypt" },
      // add more mock rows to demonstrate pagination
      ...Array.from({ length: 32 }).map((_, i) => {
        const idx = 7 + i;
        const statuses = ["Paid", "Pending", "Canceled", "Paid", "Paid"];
        const payments = ["Cash", "Credit", "PayPal"];
        return {
          id: `#ORD-${1000 + idx}`,
          customer: `Customer ${idx}`,
          email: `cust${idx}@mail.com`,
          date: `2025-0${(idx % 9) + 1}-0${(idx % 28) + 1}`.slice(0, 10),
          amount: Math.round(50 + Math.random() * 1000),
          payment: payments[idx % payments.length],
          status: statuses[idx % statuses.length],
          items: [{ name: "Sample", price: 50, qty: 1 }],
          address: "Unknown",
        };
      }),
    ],
    []
  );

  // --------------- Filtering logic ---------------
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date();

    return allOrders.filter((o) => {
      // search by id or customer name or email
      if (q) {
        const match = o.id.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          (o.email && o.email.toLowerCase().includes(q));
        if (!match) return false;
      }

      // status filter
      if (statusFilter !== "all" && o.status.toLowerCase() !== statusFilter.toLowerCase()) return false;

      // payment filter
      if (paymentFilter !== "all" && o.payment.toLowerCase() !== paymentFilter.toLowerCase()) return false;

      // date range
      if (dateRange !== "all") {
        const orderDate = new Date(o.date);
        if (dateRange === "today") {
          if (!(orderDate.toDateString() === now.toDateString())) return false;
        } else if (dateRange === "week") {
          const weekAgo = new Date();
          weekAgo.setDate(now.getDate() - 7);
          if (orderDate < weekAgo) return false;
        } else if (dateRange === "month") {
          const monthAgo = new Date();
          monthAgo.setMonth(now.getMonth() - 1);
          if (orderDate < monthAgo) return false;
        }
      }

      return true;
    });
  }, [allOrders, query, dateRange, statusFilter, paymentFilter]);

  // pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  // --------------- Stats for top cards ---------------
  const stats = useMemo(() => {
    const total = filtered.length;
    const paid = filtered.filter((o) => o.status.toLowerCase() === "paid").length;
    const pending = filtered.filter((o) => o.status.toLowerCase() === "pending").length;
    const canceled = filtered.filter((o) => o.status.toLowerCase() === "canceled").length;
    const revenue = filtered.reduce((s, o) => s + (Number(o.amount) || 0), 0);
    return { total, paid, pending, canceled, revenue };
  }, [filtered]);

  // --------------- Charts initialization ---------------
  useEffect(() => {
    // helper to destroy chart if exists
    const destroyIf = (id) => {
      const c = Chart.getChart(id);
      if (c) c.destroy();
    };

    // Orders per month (bar) - using mock aggregation
    destroyIf("ordersPerMonth");
    const ordersPerMonthCtx = document.getElementById("ordersPerMonth");
    if (ordersPerMonthCtx) {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const counts = months.map((m, i) => Math.floor(Math.random() * 40) + 5); // mock
      new Chart(ordersPerMonthCtx, {
        type: "bar",
        data: { labels: months, datasets: [{ label: "Orders", data: counts, backgroundColor: "#6366f1", borderRadius: 6 }] },
        options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { color: "#999" } }, x: { ticks: { color: "#999" } } } }
      });
    }

    // Revenue per month (line)
    destroyIf("revenuePerMonth");
    const revenueCtx = document.getElementById("revenuePerMonth");
    if (revenueCtx) {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const values = months.map((m, i) => Math.floor(Math.random() * 20000) + 2000); // mock
      new Chart(revenueCtx, {
        type: "line",
        data: { labels: months, datasets: [{ label: "Revenue", data: values, borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.12)", fill: true, tension:0.3 }] },
        options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { color: "#999" } }, x: { ticks: { color: "#999" } } } }
      });
    }

    // Orders by status (doughnut)
    destroyIf("ordersByStatus");
    const invoiceCtx = document.getElementById("ordersByStatus");
    if (invoiceCtx) {
      const values = [
        filtered.filter(o => o.status.toLowerCase() === "paid").length || 1,
        filtered.filter(o => o.status.toLowerCase() === "pending").length || 1,
        filtered.filter(o => o.status.toLowerCase() === "canceled").length || 1,
      ];
      new Chart(invoiceCtx, {
        type: "doughnut",
        data: { labels: ["Paid", "Pending", "Canceled"], datasets: [{ data: values, backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"] }] },
        options: { plugins: { legend: { position: "bottom", labels: { color: "#999" } } } }
      });
    }

    // cleanup handled by Chart.getChart destruction above when re-run
  }, [filtered]); // re-create when filters change so charts reflect filtered data

  // --------------- Actions ---------------
  const handleDownloadCSV = () => {
    const rows = [
      ["Order ID", "Customer", "Email", "Date", "Amount", "Payment", "Status"]
    ];
    filtered.forEach(o => rows.push([o.id, o.customer, o.email, o.date, o.amount, o.payment, o.status]));
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csv);
    link.download = `orders_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  const handleRefresh = () => {
    // placeholder for API refresh — here just re-run charts by toggling a state if needed
    // we simply reset page to 1 to visualize refresh behavior
    setPage(1);
  };

  const openDetails = (order) => {
    setSelectedOrder(order);
    setOpenModal(true);
  };

  // --------------- Render ---------------
  return (
    <div className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(prev => !prev)} />
      <Navbar onToggleSidebar={() => setSidebarOpen(prev => !prev)} isSidebarOpen={sidebarOpen} />

      <main className="dashboard-main">
        {/* header + filters */}
        <section className="orders-header">
          <div className="title-block">
            <h2>Orders</h2>
            <p className="muted">Manage and review customer orders</p>
          </div>

          <div className="filter-bar">
            <input placeholder="Search by Order ID, customer or email..." value={query} onChange={(e) => setQuery(e.target.value)} className="filter-input" />

            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="filter-select">
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
            </select>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
              <option value="all">All statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Canceled">Canceled</option>
              <option value="Refunded">Refunded</option>
            </select>

            <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="filter-select">
              <option value="all">All payments</option>
              <option value="Cash">Cash</option>
              <option value="Credit">Credit</option>
              <option value="PayPal">PayPal</option>
            </select>

          

            <button className="btn outline small" onClick={() => { setQuery(""); setDateRange("all"); setStatusFilter("all"); setPaymentFilter("all"); setPage(1); }}>
              Reset
            </button>
          </div>
        </section>

<section className="orders-stats-v2">
  <div className="card-stat">
    <div className="card-icon icon-primary"><FaClipboardList /></div>
    <div className="card-info">
      <h4>Total Orders</h4>
      <p>{stats.total}</p>
    </div>
  </div>

  <div className="card-stat">
    <div className="card-icon icon-success"><FaMoneyBillWave /></div>
    <div className="card-info">
      <h4>Paid</h4>
      <p>{stats.paid}</p>
    </div>
  </div>

  <div className="card-stat">
    <div className="card-icon icon-warning"><FaHourglassHalf /></div>
    <div className="card-info">
      <h4>Pending</h4>
      <p>{stats.pending}</p>
    </div>
  </div>

  <div className="card-stat">
    <div className="card-icon icon-danger"><FaTimesCircle /></div>
    <div className="card-info">
      <h4>Canceled</h4>
      <p>{stats.canceled}</p>
    </div>
  </div>

  <div className="card-stat">
    <div className="card-icon icon-purple"><FaChartLine /></div>
    <div className="card-info">
      <h4>Revenue</h4>
      <p>${stats.revenue.toLocaleString()}</p>
    </div>
  </div>
</section>

        {/* charts area */}
        <section className="orders-charts">
          <div className="chart-card">
            <div className="chart-head">
              <h3>Orders per month</h3>
            </div>
            <canvas id="ordersPerMonth"></canvas>
          </div>

          <div className="chart-card">
            <div className="chart-head">
              <h3>Revenue per month</h3>
            </div>
            <canvas id="revenuePerMonth"></canvas>
          </div>

          <div className="chart-card small">
            <div className="chart-head">
              <h3>By status</h3>
            </div>
            <canvas id="ordersByStatus"></canvas>
          </div>
        </section>

        {/* table actions */}
        <section className="table-actions">
          <div className="left">
            <button className="btn" onClick={() => { /* Add new order placeholder */ alert("Add new order (implement API)"); }}><FaPlus /> Add New Order</button>
            <button className="btn outline" onClick={handleDownloadCSV}><FaFileCsv /> Export CSV</button>
            <button className="btn outline" onClick={handleRefresh}><FaSyncAlt /> Refresh</button>
          </div>

          <div className="right muted">
            <span>Showing <strong>{filtered.length ?? 0}</strong> results</span>
          </div>
        </section>

        {/* main table */}
        <section className="table-section orders-table-section">
          <table className="data-table orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th style={{width:120}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>
                    <div className="cust-cell">
                      <strong>{o.customer}</strong>
                      <div className="muted small">{o.email}</div>
                    </div>
                  </td>
                  <td>{o.date}</td>
                  <td>${o.amount}</td>
                  <td>{o.payment}</td>
                  <td>
                    <span className={`status-pill ${o.status.toLowerCase()}`}>{o.status}</span>
                  </td>
                  <td>
                    <button className="btn small" onClick={() => openDetails(o)}><FaEye /> View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* pagination */}
          <div className="pagination-row">
            <div>
              <button className="btn small outline" onClick={() => setPage(1)} disabled={page === 1}>First</button>
              <button className="btn small outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
              <span className="muted">Page {page} / {totalPages}</span>
              <button className="btn small outline" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</button>
              <button className="btn small outline" onClick={() => setPage(totalPages)} disabled={page === totalPages}>Last</button>
            </div>
          </div>
        </section>

        {/* footer */}
        <footer className="dashboard-footer" style={{ marginTop: 40 }}>
          © 2025 Smart Dashboard — Orders
        </footer>
      </main>

      {/* Modal */}
      {openModal && selectedOrder && (
        <div className="modal-backdrop" onClick={() => setOpenModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Order Details — {selectedOrder.id}</h3>
              <button className="btn small outline" onClick={() => setOpenModal(false)}>Close</button>
            </div>

            <div className="modal-body">
              <div className="modal-grid">
                <div>
                  <strong>Customer</strong>
                  <p>{selectedOrder.customer} · {selectedOrder.email}</p>
                  <strong>Address</strong>
                  <p>{selectedOrder.address}</p>
                </div>

                <div>
                  <strong>Payment</strong>
                  <p>{selectedOrder.payment}</p>
                  <strong>Date</strong>
                  <p>{selectedOrder.date}</p>
                  <strong>Status</strong>
                  <p>{selectedOrder.status}</p>
                </div>
              </div>

              <hr />

              <h4>Items</h4>
              <table className="data-table small">
                <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
                <tbody>
                  {selectedOrder.items.map((it, idx) => (
                    <tr key={idx}><td>{it.name}</td><td>${it.price}</td><td>{it.qty}</td><td>${it.price * it.qty}</td></tr>
                  ))}
                </tbody>
              </table>

              <div className="modal-total">
                <strong>Total:</strong> <span>${selectedOrder.amount}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}