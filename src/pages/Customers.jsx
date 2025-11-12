import React, { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./Customers.css";
import {
  FaSearch,
  FaFilter,
  FaPlus,
  FaDownload,
  FaEye,
  FaEdit,
  FaTrash,
  FaChartLine,
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaSortAmountDownAlt,
} from "react-icons/fa";
import Chart from "chart.js/auto";

/*
  Customers page:
  - header + filters (search / date range / status / type)
  - stats cards
  - charts (growth line, status doughnut, top spenders bar)
  - table (pagination, actions)
  - modal drawer for details/add/edit
  - export CSV
  - fake data ready for API integration
*/

const MOCK_CUSTOMERS = [
  { id: "C-1001", name: "Ahmed Ali", email: "ahmed@mail.com", phone: "+201234567890", address: "Cairo, Egypt", joined: "2025-01-03", orders: 12, spent: 2450, status: "Active", type: "Regular" },
  { id: "C-1002", name: "Mona Saeed", email: "mona@mail.com", phone: "+201112223334", address: "Alexandria, Egypt", joined: "2025-02-20", orders: 5, spent: 760, status: "New", type: "VIP" },
  { id: "C-1003", name: "Omar Hassan", email: "omar@mail.com", phone: "+201100998877", address: "Giza, Egypt", joined: "2024-11-12", orders: 20, spent: 5400, status: "Active", type: "Regular" },
  { id: "C-1004", name: "Salma Nabil", email: "salma@mail.com", phone: "+201234009988", address: "Tanta, Egypt", joined: "2025-03-05", orders: 0, spent: 0, status: "Banned", type: "Regular" },
  { id: "C-1005", name: "Hassan Ali", email: "hassan@mail.com", phone: "+201098765432", address: "Mansoura, Egypt", joined: "2024-12-15", orders: 7, spent: 980, status: "Active", type: "Premium" },
];

const STATUS_OPTIONS = ["All", "Active", "New", "Banned"];
const TYPE_OPTIONS = ["All", "Regular", "VIP", "Premium"];

export default function CustomersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // filters & UI state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [range, setRange] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // data + paging
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  // modal / drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // charts refs
  const growthRef = useRef(null);
  const statusRef = useRef(null);
  const topRef = useRef(null);
  const growthChart = useRef(null);
  const statusChart = useRef(null);
  const topChart = useRef(null);

  useEffect(() => {
    setCustomers(MOCK_CUSTOMERS);
  }, []);

  // derive filtered data
  const filtered = customers.filter((c) => {
    if (search) {
      const s = search.toLowerCase();
      if (!(c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || c.id.toLowerCase().includes(s))) return false;
    }
    if (statusFilter !== "All" && c.status !== statusFilter) return false;
    if (typeFilter !== "All" && c.type !== typeFilter) return false;
    if (range === "today") {
      const today = new Date().toISOString().slice(0,10);
      if (c.joined !== today) return false;
    }
    if (range === "week") {
      const sevenAgo = new Date(Date.now() - 7*24*3600*1000);
      if (new Date(c.joined) < sevenAgo) return false;
    }
    if (range === "month") {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth()-1);
      if (new Date(c.joined) < oneMonthAgo) return false;
    }
    if (range === "custom") {
      if (dateFrom && new Date(c.joined) < new Date(dateFrom)) return false;
      if (dateTo && new Date(c.joined) > new Date(dateTo)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const displayed = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);

  // ========== Charts build ==========
  useEffect(() => {
    const destroy = (ref) => { 
      if (ref.current) { 
        ref.current.destroy(); 
        ref.current = null; 
      } 
    };

    // Growth chart
    destroy(growthChart);
    if (growthRef.current) {
      const months = Array.from({length:12}, (_,i)=>{
        const d = new Date(); 
        d.setMonth(d.getMonth() - (11 - i));
        return d.toLocaleString("en-US", { month: "short" });
      });
      
      const monthlyCounts = months.map((m,i) => Math.floor(Math.random()*40) + 5);
      
      growthChart.current = new Chart(growthRef.current, {
        type: "line",
        data: {
          labels: months,
          datasets: [{
            label: "New Customers",
            data: monthlyCounts,
            borderColor: "#60a5fa",
            backgroundColor: "rgba(96,165,250,0.12)",
            tension: 0.35,
            fill: true,
            pointRadius: 3,
          }]
        },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#94a3b8" } },
            y: { ticks: { color: "#94a3b8" } }
          },
          maintainAspectRatio: false
        }
      });
    }

    // Status chart
    destroy(statusChart);
    if (statusRef.current) {
      const counts = {
        Active: filtered.filter(c=>c.status==="Active").length,
        New: filtered.filter(c=>c.status==="New").length,
        Banned: filtered.filter(c=>c.status==="Banned").length,
      };
      statusChart.current = new Chart(statusRef.current, {
        type: "doughnut",
        data: {
          labels: Object.keys(counts),
          datasets: [{ 
            data: Object.values(counts), 
            backgroundColor: ["#10B981","#F59E0B","#EF4444"] 
          }]
        },
        options: {
          plugins: { 
            legend: { 
              position: "bottom", 
              labels: { 
                color: "#94a3b8",
                padding: 15,
                usePointStyle: true
              } 
            } 
          },
          maintainAspectRatio: false,
          cutout: "55%"
        }
      });
    }

    // Top spenders chart
    destroy(topChart);
    if (topRef.current) {
      const top = [...customers].sort((a,b)=>b.spent-a.spent).slice(0,6);
      topChart.current = new Chart(topRef.current, {
        type: "bar",
        data: {
          labels: top.map(t => t.name.length>12 ? t.name.slice(0,12)+"..." : t.name),
          datasets: [{ 
            data: top.map(t=>t.spent), 
            backgroundColor: "#8B5CF6", 
            borderRadius: 6 
          }]
        },
        options: {
          plugins: { legend: { display: false } },
          scales: { 
            x: { ticks: { color: "#94a3b8" } }, 
            y: { ticks: { color: "#94a3b8" } } 
          },
          maintainAspectRatio: false
        }
      });
    }

    return () => {
      destroy(growthChart); 
      destroy(statusChart); 
      destroy(topChart);
    };
  }, [customers, filtered]);

  // ========== Actions ==========
  const handleExportCSV = () => {
    const rows = [
      ["ID","Name","Email","Phone","Address","Joined","Orders","Spent","Status","Type"],
      ...filtered.map(c => [c.id,c.name,c.email,c.phone,c.address,c.joined,c.orders,c.spent,c.status,c.type])
    ];
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openAdd = () => { 
    setEditing(null); 
    setDrawerOpen(true); 
  };
  
  const openView = (c) => { 
    setEditing(c); 
    setDrawerOpen(true); 
  };
  
  const handleDelete = (id) => {
    if (!window.confirm("Delete this customer?")) return;
    setCustomers(prev => prev.filter(p => p.id !== id));
  };
  
  const handleSave = (payload) => {
    if (payload.id) {
      setCustomers(prev => prev.map(p => p.id === payload.id ? {...p, ...payload} : p));
    } else {
      // إصلاح الخطأ هنا - كان فيه مشكلة في بناء الجملة
      const newC = { 
        id: `C-${Math.floor(Math.random()*9000)+1000}`, 
        ...payload 
      };
      setCustomers(prev => [newC, ...prev]);
    }
    setDrawerOpen(false);
  };

  // simple stats
  const stats = {
    total: customers.length,
    active: customers.filter(c=>c.status==="Active").length,
    newly: customers.filter(c=>c.status==="New").length,
    banned: customers.filter(c=>c.status==="Banned").length,
    avgOrders: Math.round(customers.reduce((s,c)=>s+c.orders,0)/Math.max(1,customers.length))
  };

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(s=>!s)} />
      <Navbar onToggleSidebar={() => setSidebarOpen(s=>!s)} isSidebarOpen={sidebarOpen} />

      <main className="customers-main">
        {/* header */}
        <div className="customers-header">
          <div>
            <h2>Customers</h2>
            <p className="muted">Overview of customers — search, filter, export and manage.</p>
          </div>

          <div className="header-actions">
            <button className="btn outline" onClick={handleExportCSV}>
              <FaDownload/> Export
            </button>
            <button className="btn primary" onClick={openAdd}>
              <FaPlus/> Add Customer
            </button>
          </div>
        </div>

       {/* filters */}
<div className="cust-filters card">
  <div className="cust-filters-left">
    <div className="cust-search-box">
      <FaSearch className="cust-search-icon" />
      <input 
        placeholder="Search by name / email / id" 
        value={search} 
        onChange={e=>{
          setSearch(e.target.value); 
          setPage(1);
        }} 
      />
    </div>

    <select 
      value={statusFilter} 
      onChange={e=>{
        setStatusFilter(e.target.value); 
        setPage(1);
      }}
    >
      {STATUS_OPTIONS.map(s=> (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>

    <select 
      value={typeFilter} 
      onChange={e=>{
        setTypeFilter(e.target.value); 
        setPage(1);
      }}
    >
      {TYPE_OPTIONS.map(s=> (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  </div>

  <div className="cust-filters-right">
    <select 
      value={range} 
      onChange={e=>{
        setRange(e.target.value); 
        setPage(1);
      }}
    >
      <option value="all">All time</option>
      <option value="today">Today</option>
      <option value="week">Last 7 days</option>
      <option value="month">Last 30 days</option>
      <option value="custom">Custom</option>
    </select>

    {range === "custom" && (
      <div className="cust-date-inputs">
        <input 
          type="date" 
          value={dateFrom} 
          onChange={e=>setDateFrom(e.target.value)} 
        />
        <input 
          type="date" 
          value={dateTo} 
          onChange={e=>setDateTo(e.target.value)} 
        />
      </div>
    )}

    <button className="btn outline" onClick={() => {
      setSearch(""); 
      setStatusFilter("All"); 
      setTypeFilter("All"); 
      setRange("all"); 
      setDateFrom(""); 
      setDateTo("");
      setPage(1);
    }}>
      Reset
    </button>
  </div>
</div>

        {/* stats */}
        <section className="stats-row">
          <div className="stat-card total card">
            <div className="stat-left"><FaUsers/></div>
            <div className="stat-right">
              <h4>Total Customers</h4>
              <p>{stats.total}</p>
            </div>
          </div>

          <div className="stat-card active card">
            <div className="stat-left"><FaUserCheck/></div>
            <div className="stat-right">
              <h4>Active</h4>
              <p>{stats.active}</p>
            </div>
          </div>

          <div className="stat-card newly card">
            <div className="stat-left"><FaChartLine/></div>
            <div className="stat-right">
              <h4>New</h4>
              <p>{stats.newly}</p>
            </div>
          </div>

          <div className="stat-card banned card">
            <div className="stat-left"><FaUserTimes/></div>
            <div className="stat-right">
              <h4>Banned</h4>
              <p>{stats.banned}</p>
            </div>
          </div>

          <div className="stat-card avg card">
            <div className="stat-left"><FaSortAmountDownAlt/></div>
            <div className="stat-right">
              <h4>Avg Orders</h4>
              <p>{stats.avgOrders}</p>
            </div>
          </div>
        </section>

        {/* charts */}
        <section className="charts-row">
          <div className="chart-card">
            <h3>Customer Growth</h3>
            <div className="chart-area">
              <canvas ref={growthRef}></canvas>
            </div>
          </div>

          <div className="chart-card small">
            <h3>Status Distribution</h3>
            <div className="chart-area small">
              <canvas ref={statusRef}></canvas>
            </div>
          </div>

          <div className="chart-card">
            <h3>Top Customers (by spent)</h3>
            <div className="chart-area">
              <canvas ref={topRef}></canvas>
            </div>
          </div>
        </section>

        {/* table */}
        <section className="table-section card">
          <div className="table-head">
            <h3>Customers</h3>
            <div className="table-meta muted">
              {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayed.length > 0 ? (
                  displayed.map(c => (
                    <tr key={c.id}>
                      <td className="mono">{c.id}</td>
                      <td className="name-cell">
                        <div className="avatar">
                          {c.name.split(" ").map(n=>n[0]).slice(0,2).join("")}
                        </div>
                        <div className="customer-info">
                          <div className="customer-name">{c.name}</div>
                          <div className="muted small customer-address">{c.address}</div>
                        </div>
                      </td>
                      <td>{c.email}</td>
                      <td>{c.phone}</td>
                      <td>{c.joined}</td>
                      <td>{c.orders}</td>
                      <td>${c.spent.toLocaleString()}</td>
                      <td>
                        <span className={`status ${c.status.toLowerCase()}`}>
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions">
                          <button className="icon" title="View" onClick={()=>openView(c)}>
                            <FaEye/>
                          </button>
                          <button className="icon" title="Edit" onClick={()=>{ 
                            setEditing(c); 
                            setDrawerOpen(true);
                          }}>
                            <FaEdit/>
                          </button>
                          <button className="icon danger" title="Delete" onClick={()=>handleDelete(c.id)}>
                            <FaTrash/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="no-results">
                      No customers found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <div className="muted">
              Page {page} of {totalPages}
            </div>
            <div className="pag-controls">
              <button 
                className="btn outline small" 
                disabled={page===1} 
                onClick={()=>setPage(p=>Math.max(1,p-1))}
              >
                Prev
              </button>
              <button 
                className="btn outline small" 
                disabled={page===totalPages} 
                onClick={()=>setPage(p=>Math.min(totalPages,p+1))}
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {/* drawer/modal */}
        {drawerOpen && (
          <CustomerDrawer
            initial={editing}
            onClose={() => { 
              setDrawerOpen(false); 
              setEditing(null); 
            }}
            onSave={handleSave}
          />
        )}
      </main>
    </div>
  );
}

/* ---------- Drawer component (view/edit/add) ---------- */
function CustomerDrawer({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    id: initial?.id || "",
    name: initial?.name || "",
    email: initial?.email || "",
    phone: initial?.phone || "",
    address: initial?.address || "",
    joined: initial?.joined || new Date().toISOString().slice(0,10),
    orders: initial?.orders || 0,
    spent: initial?.spent || 0,
    status: initial?.status || "Active",
    type: initial?.type || "Regular",
    notes: initial?.notes || "",
  });

  function submit(e) {
    e.preventDefault();
    if (!form.name || !form.email) {
      return alert("Name and email required");
    }
    onSave(form);
  }

  return (
    <div className="cust-drawer-backdrop" role="dialog" onClick={onClose}>
  <aside className="cust-drawer" onClick={e => e.stopPropagation()}>
    <div className="cust-drawer-head">
      <h4>{form.id ? `Customer • ${form.name}` : "Add New Customer"}</h4>
      <button className="cust-btn-close" onClick={onClose}>
        Close
      </button>
    </div>

    <form className="cust-drawer-body" onSubmit={submit}>
      <div className="cust-drawer-grid">
        <div className="cust-form-column">
          <label className="cust-label">Full name</label>
          <input 
            className="cust-input"
            value={form.name} 
            onChange={e=>setForm({...form,name:e.target.value})} 
            required
          />

          <label className="cust-label">Email</label>
          <input 
            type="email"
            className="cust-input"
            value={form.email} 
            onChange={e=>setForm({...form,email:e.target.value})} 
            required
          />

          <label className="cust-label">Phone</label>
          <input 
            className="cust-input"
            value={form.phone} 
            onChange={e=>setForm({...form,phone:e.target.value})} 
          />
        </div>

        <div className="cust-form-column">
          <label className="cust-label">Address</label>
          <input 
            className="cust-input"
            value={form.address} 
            onChange={e=>setForm({...form,address:e.target.value})} 
          />

          <label className="cust-label">Joined</label>
          <input 
            type="date" 
            className="cust-input"
            value={form.joined} 
            onChange={e=>setForm({...form,joined:e.target.value})} 
          />

          <label className="cust-label">Status</label>
          <select 
            className="cust-select"
            value={form.status} 
            onChange={e=>setForm({...form,status:e.target.value})}
          >
            <option>Active</option>
            <option>New</option>
            <option>Banned</option>
          </select>
        </div>
      </div>

      <label className="cust-label">Customer Type</label>
      <select 
        className="cust-select"
        value={form.type} 
        onChange={e=>setForm({...form,type:e.target.value})}
      >
        <option>Regular</option>
        <option>VIP</option>
        <option>Premium</option>
      </select>

      <label className="cust-label">Orders</label>
      <input 
        type="number"
        className="cust-input"
        value={form.orders} 
        onChange={e=>setForm({...form,orders:parseInt(e.target.value) || 0})} 
      />

      <label className="cust-label">Total Spent ($)</label>
      <input 
        type="number"
        step="0.01"
        className="cust-input"
        value={form.spent} 
        onChange={e=>setForm({...form,spent:parseFloat(e.target.value) || 0})} 
      />

      <label className="cust-label">Notes</label>
      <textarea 
        className="cust-textarea"
        value={form.notes} 
        onChange={e=>setForm({...form,notes:e.target.value})} 
        rows={4} 
        placeholder="Additional notes about this customer..."
      />

      <div className="cust-drawer-actions">
        <button type="button" className="cust-btn-cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="cust-btn-save">
          {form.id ? "Save Changes" : "Create Customer"}
        </button>
      </div>
    </form>
  </aside>
</div>
  );
}