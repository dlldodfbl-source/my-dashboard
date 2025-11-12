import React, { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./Dashboard.css";
import {
  FaUsers,
  FaBoxOpen,
  FaFileInvoiceDollar,
  FaDownload,
  FaUserFriends,
  FaArrowUp,
} from "react-icons/fa";
import Chart from "chart.js/auto";

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("users");

  // per-chart filters (default values)
  const [salesYear, setSalesYear] = useState("2025");
  const [salesType, setSalesType] = useState("sales");
  const [customersYear, setCustomersYear] = useState("2025");
  const [invoiceYear, setInvoiceYear] = useState("2025");
  const [productsRange, setProductsRange] = useState("3m");

  const chartsRef = useRef({
    sales: null,
    customers: null,
    invoice: null,
    products: null,
    summary: null,
  });

  const handleToggleSidebar = () => setSidebarOpen((s) => !s);

  // ----- fake data (you'll replace with API later) -----
  const fake = {
    salesByMonth: {
      2025: [12000, 9000, 15000, 13000, 17000, 22000, 18000, 25000, 21000, 19000, 23000, 26000],
      2024: [9000, 7000, 11000, 9000, 14000, 17000, 15000, 18000, 16000, 15500, 18000, 20000],
    },
    customersByMonth: {
      2025: [120, 90, 160, 200, 220, 250, 230, 260, 300, 280, 350, 400],
      2024: [80, 60, 100, 120, 130, 140, 110, 120, 140, 130, 150, 160],
    },
    invoicesByStatus: {
      2025: { paid: 65, pending: 25, canceled: 10 },
      2024: { paid: 55, pending: 30, canceled: 15 },
    },
    topProducts: {
      "3m": [
        { name: "iPhone 15", value: 320 },
        { name: "MacBook Pro", value: 260 },
        { name: "AirPods", value: 190 },
      ],
      "12m": [
        { name: "iPhone 15", value: 1200 },
        { name: "MacBook Pro", value: 950 },
        { name: "AirPods", value: 720 },
      ],
    },
    summary: {
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      revenue: [15000, 12000, 18000, 20000, 24000, 26000],
      invoices: [40, 35, 50, 55, 65, 70],
    },
    tables: {
      users: [
        { name: "John", email: "john@mail.com", role: "Admin" },
        { name: "Sara", email: "sara@mail.com", role: "Editor" },
      ],
      customers: [
        { name: "Ahmed", email: "ahmed@gmail.com", purchases: 12 },
        { name: "Mona", email: "mona@gmail.com", purchases: 8 },
      ],
      products: [
        { name: "Laptop HP", price: "$1200", stock: 35 },
        { name: "iPhone 15", price: "$999", stock: 20 },
      ],
      orders: [
        { id: "#ORD-1001", customer: "Ahmed", amount: "$450", status: "Paid" },
        { id: "#ORD-1002", customer: "Mona", amount: "$620", status: "Pending" },
      ],
    },
  };

  // ----- helper to destroy chart safely -----
  const destroyChartIfExists = (refName) => {
    const c = chartsRef.current[refName];
    if (c && typeof c.destroy === "function") {
      try { c.destroy(); } catch (e) {}
      chartsRef.current[refName] = null;
    }
    // also try Chart.getChart(canvasId) fallback
  };

  // ----- build all charts (recreate when filters change) -----
  useEffect(() => {
    // SALES (bar)
    destroyChartIfExists("sales");
    const salesCtx = document.getElementById("salesChart");
    if (salesCtx) {
      const salesData = fake.salesByMonth[salesYear] || fake.salesByMonth["2025"];
      chartsRef.current.sales = new Chart(salesCtx, {
        type: "bar",
        data: {
          labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
          datasets: [{
            label: salesType === "sales" ? "Sales" : "Revenue",
            data: salesData,
            backgroundColor: "#6366f1",
            borderRadius: 6,
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { color: "#cbd5e1" } },
            x: { ticks: { color: "#cbd5e1" } },
          },
        },
      });
    }

    // CUSTOMERS (line)
    destroyChartIfExists("customers");
    const custCtx = document.getElementById("customersChart");
    if (custCtx) {
      const custData = fake.customersByMonth[customersYear] || fake.customersByMonth["2025"];
      chartsRef.current.customers = new Chart(custCtx, {
        type: "line",
        data: {
          labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
          datasets: [{
            label: "New Customers",
            data: custData,
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.08)",
            tension: 0.3,
            fill: true,
            pointRadius: 3,
            pointBackgroundColor: "#10b981",
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { ticks: { color: "#cbd5e1" } }, x: { ticks: { color: "#cbd5e1" } } },
        },
      });
    }

    // INVOICE (doughnut)
    destroyChartIfExists("invoice");
    const invCtx = document.getElementById("invoiceChart");
    if (invCtx) {
      const inv = fake.invoicesByStatus[invoiceYear] || fake.invoicesByStatus["2025"];
      chartsRef.current.invoice = new Chart(invCtx, {
        type: "doughnut",
        data: {
          labels: ["Paid","Pending","Canceled"],
          datasets: [{ data: [inv.paid, inv.pending, inv.canceled], backgroundColor: ["#22c55e","#eab308","#ef4444"] }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { color: "#cbd5e1" } } },
        },
      });
    }

    // TOP PRODUCTS (horizontal bar)
    destroyChartIfExists("products");
    const prodCtx = document.getElementById("topProductsChart");
    if (prodCtx) {
      const list = fake.topProducts[productsRange] || fake.topProducts["3m"];
      chartsRef.current.products = new Chart(prodCtx, {
        type: "bar",
        data: {
          labels: list.map((p) => p.name),
          datasets: [{ data: list.map((p) => p.value), backgroundColor: ["#818cf8","#6366f1","#4f46e5","#4338ca","#3730a3"] }],
        },
        options: {
          indexAxis: "y",
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { ticks: { color: "#cbd5e1" } }, y: { ticks: { color: "#cbd5e1" } } },
        },
      });
    }

    // SUMMARY (dual)
    destroyChartIfExists("summary");
    const summaryCtx = document.getElementById("summaryChart");
    if (summaryCtx) {
      chartsRef.current.summary = new Chart(summaryCtx, {
        type: "bar",
        data: {
          labels: fake.summary.months,
          datasets: [
            { label: "Revenue ($)", data: fake.summary.revenue, backgroundColor: "#3b82f6" },
            { label: "Invoices", data: fake.summary.invoices, backgroundColor: "#10b981" },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: "#cbd5e1" } } },
          scales: { y: { ticks: { color: "#cbd5e1" } }, x: { ticks: { color: "#cbd5e1" } } },
        },
      });
    }

    // cleanup on unmount (defensive)
    return () => {
      destroyChartIfExists("sales");
      destroyChartIfExists("customers");
      destroyChartIfExists("invoice");
      destroyChartIfExists("products");
      destroyChartIfExists("summary");
    };
  }, [salesYear, salesType, customersYear, invoiceYear, productsRange]);

  // ----- when sidebar toggles, resize charts to avoid blur/quality issue -----
  useEffect(() => {
    const resizeAll = () => {
      Object.values(chartsRef.current).forEach((c) => {
        if (c && typeof c.resize === "function") {
          try { c.resize(); c.update(); } catch (e) {}
        }
      });
    };

    // small timeout after animation ends
    const t = setTimeout(resizeAll, 260);
    return () => clearTimeout(t);
  }, [sidebarOpen]);

  // ----- Download CSV (build from current displayed fake data) -----
  const handleDownload = () => {
    const rows = [];
    rows.push(["Section", "Key", "Value"].join(","));
    // Sales by month (current salesYear)
    const sales = fake.salesByMonth[salesYear] || fake.salesByMonth["2025"];
    sales.forEach((v, idx) => rows.push(["Sales", `Month ${idx+1}`, v].join(",")));

    // Customers
    const cust = fake.customersByMonth[customersYear] || fake.customersByMonth["2025"];
    cust.forEach((v, idx) => rows.push(["Customers", `Month ${idx+1}`, v].join(",")));

    // Invoices status
    const inv = fake.invoicesByStatus[invoiceYear] || fake.invoicesByStatus["2025"];
    rows.push(["Invoices", "Paid", inv.paid].join(","));
    rows.push(["Invoices", "Pending", inv.pending].join(","));
    rows.push(["Invoices", "Canceled", inv.canceled].join(","));

    // Top products (current range)
    const pr = fake.topProducts[productsRange] || fake.topProducts["3m"];
    pr.forEach((p) => rows.push(["Top Product", p.name, p.value].join(",")));

    const csv = "data:text/csv;charset=utf-8," + rows.join("\n");
    const encoded = encodeURI(csv);
    const link = document.createElement("a");
    link.href = encoded;
    link.download = `dashboard_report_${Date.now()}.csv`;
    link.click();
  };

  // ----- helper to render the table for current tab -----
  const renderTable = () => {
    const tableData = fake.tables[activeTab];
    if (!tableData || tableData.length === 0) return <p>No data</p>;
    const headers = Object.keys(tableData[0]);
    return (
      <table className="data-table">
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h.toUpperCase()}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((row, i) => (
            <tr key={i}>
              {headers.map((h) => <td key={h}>{row[h]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={handleToggleSidebar} />
      <Navbar onToggleSidebar={handleToggleSidebar} isSidebarOpen={sidebarOpen} />

      <main className="dashboard-main">
        {/* header + global filters */}
        <section className="dashboard-header">
          <div>
            <h2>📊 Dashboard Overview</h2>
          
          </div>

          <div className="filters">
            <select value={salesYear} onChange={(e) => setSalesYear(e.target.value)} aria-label="Sales year">
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>

            <select value={salesType} onChange={(e) => setSalesType(e.target.value)} aria-label="Sales type">
              <option value="sales">Sales</option>
              <option value="revenue">Revenue</option>
            </select>

            <button className="download-btn" onClick={handleDownload}><FaDownload /> Download</button>
          </div>
        </section>

        {/* stats */}
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-icon users"><FaUserFriends /></div><div><h3>Users</h3><p>1,248</p></div></div>
          <div className="stat-card"><div className="stat-icon customers"><FaUsers /></div><div><h3>Customers</h3><p>982</p></div></div>
          <div className="stat-card"><div className="stat-icon products"><FaBoxOpen /></div><div><h3>Products</h3><p>132</p></div></div>
          <div className="stat-card"><div className="stat-icon revenue"><FaFileInvoiceDollar /></div><div><h3>Revenue</h3><p>$12,560</p></div></div>
        </section>

        {/* charts area: each chart has its own small filter UI */}
        <section className="charts-grid">
          <div className="chart-box full">
            <div className="chart-header">
              <h3>Monthly {salesType === "sales" ? "Sales" : "Revenue"}</h3>
              <div className="chart-filter">
                <label>Year</label>
                <select value={salesYear} onChange={(e) => setSalesYear(e.target.value)}>
                  <option>2025</option><option>2024</option>
                </select>
                <label>Type</label>
                <select value={salesType} onChange={(e) => setSalesType(e.target.value)}>
                  <option value="sales">Sales</option>
                  <option value="revenue">Revenue</option>
                </select>
              </div>
            </div>
            <div className="chart-canvas-wrap"><canvas id="salesChart"></canvas></div>
          </div>

          <div className="chart-box">
            <div className="chart-header">
              <h3>New Customers</h3>
              <div className="chart-filter">
                <label>Year</label>
                <select value={customersYear} onChange={(e) => setCustomersYear(e.target.value)}>
                  <option>2025</option><option>2024</option>
                </select>
              </div>
            </div>
            <div className="chart-canvas-wrap"><canvas id="customersChart"></canvas></div>
          </div>

          <div className="chart-box">
            <div className="chart-header">
              <h3>Invoice Status</h3>
              <div className="chart-filter">
                <label>Year</label>
                <select value={invoiceYear} onChange={(e) => setInvoiceYear(e.target.value)}>
                  <option>2025</option><option>2024</option>
                </select>
              </div>
            </div>
            <div className="chart-canvas-wrap"><canvas id="invoiceChart"></canvas></div>
          </div>

          <div className="chart-box">
            <div className="chart-header">
              <h3>Top Products</h3>
              <div className="chart-filter">
                <label>Range</label>
                <select value={productsRange} onChange={(e) => setProductsRange(e.target.value)}>
                  <option value="3m">Last 3 months</option>
                  <option value="12m">Last 12 months</option>
                </select>
              </div>
            </div>
            <div className="chart-canvas-wrap"><canvas id="topProductsChart"></canvas></div>
          </div>

          <div className="chart-box full">
            <div className="chart-header">
              <h3>Revenue vs Invoices</h3>
              <div className="chart-filter"><label>Summary</label></div>
            </div>
            <div className="chart-canvas-wrap"><canvas id="summaryChart"></canvas></div>
          </div>
        </section>

        {/* tabs + table area (single table switching) */}
        <section className="tabs-section">
          <div className="tabs">
            {["users", "customers", "products", "orders"].map((t) => (
              <button key={t} className={activeTab === t ? "active" : ""} onClick={() => setActiveTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="tab-content">{renderTable()}</div>
        </section>

      </main>
    </div>
  );
}
