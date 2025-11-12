// Reports.jsx
import React, { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Chart from "chart.js/auto";
import { FaFileExport, FaDownload, FaRedo, FaPlus, FaEye, FaTrash, FaFilePdf, FaPrint, FaSearch, FaTimes, FaDollarSign, FaShoppingCart, FaUsers, FaTrophy, FaGlobe } from "react-icons/fa";

import "./Reports.css";

/*
  Reports page - ready for API
  - filters (date range, type, period)
  - summary cards
  - charts (line, bar, doughnut, area, horizontal)
  - table with actions
  - modal viewer
*/

const MOCK_REPORTS = [
  { id: "R-2025-001", title: "Monthly Revenue (Jan)", type: "Revenue", date: "2025-01-31", createdBy: "Admin", status: "Completed" },
  { id: "R-2025-002", title: "Orders Summary (Feb)", type: "Orders", date: "2025-02-28", createdBy: "System", status: "Completed" },
  { id: "R-2025-003", title: "Customers Growth Q1", type: "Customers", date: "2025-03-31", createdBy: "Analyst", status: "Pending" },
  { id: "R-2025-004", title: "Top Products (YTD)", type: "Products", date: "2025-04-30", createdBy: "Admin", status: "Completed" },
];

const REPORT_TYPES = ["All", "Revenue", "Orders", "Customers", "Products", "Traffic"];
const PERIODS = ["Day", "Week", "Month", "Quarter", "Year"];

export default function ReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // filters
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reportType, setReportType] = useState("All");
  const [period, setPeriod] = useState("Month");
  const [search, setSearch] = useState("");

  // data
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null); // selected report for modal
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  // chart refs
  const revenueRef = useRef(null);
  const ordersRef = useRef(null);
  const sourcesRef = useRef(null);
  const customersRef = useRef(null);
  const bestProductsRef = useRef(null);

  const revenueChart = useRef(null);
  const ordersChart = useRef(null);
  const sourcesChart = useRef(null);
  const customersChart = useRef(null);
  const bestProductsChart = useRef(null);

  useEffect(() => {
    // load mock reports (replace with API)
    setReports(MOCK_REPORTS);
  }, []);

  // filter logic for table
  const filtered = reports.filter(r => {
    if (reportType !== "All" && r.type !== reportType) return false;
    if (search && !(`${r.id} ${r.title} ${r.createdBy}`.toLowerCase().includes(search.toLowerCase()))) return false;
    if (dateFrom && new Date(r.date) < new Date(dateFrom)) return false;
    if (dateTo && new Date(r.date) > new Date(dateTo)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const displayed = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // build charts (mocked data)
  useEffect(() => {
    // cleanup helper
    const destroy = (ref) => {
      if (ref.current) {
        try { ref.current.destroy(); } catch (e) {}
        ref.current = null;
      }
    };

    // Revenue line (12 months)
    destroy(revenueChart);
    if (revenueRef.current) {
      const labels = [...Array(12)].map((_, i) => new Date(2025, i).toLocaleString("en-US", { month: "short" }));
      const data = labels.map((_, i) => Math.round(8000 + Math.random() * 30000));
      revenueChart.current = new Chart(revenueRef.current, {
        type: "line",
        data: { 
          labels, 
          datasets: [{ 
            label: "Revenue", 
            data, 
            borderColor: "#7c3aed", 
            backgroundColor: "rgba(124,58,237,0.12)", 
            fill: true, 
            tension: 0.35,
            pointBackgroundColor: "#7c3aed",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }] 
        },
        options: { 
          plugins: { 
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              titleColor: '#e6eef8',
              bodyColor: '#e6eef8',
              borderColor: 'rgba(124,58,237,0.5)',
              borderWidth: 1
            }
          }, 
          scales: { 
            x: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            }, 
            y: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            } 
          }, 
          maintainAspectRatio: false,
          interaction: {
            intersect: false,
            mode: 'index'
          }
        }
      });
    }

    // Orders bar (12 months)
    destroy(ordersChart);
    if (ordersRef.current) {
      const labels = [...Array(12)].map((_, i) => new Date(2025, i).toLocaleString("en-US", { month: "short" }));
      const data = labels.map((_, i) => Math.round(50 + Math.random() * 600));
      ordersChart.current = new Chart(ordersRef.current, {
        type: "bar",
        data: { 
          labels, 
          datasets: [{ 
            label: "Orders", 
            data, 
            backgroundColor: "#06b6d4",
            borderRadius: 6,
            borderSkipped: false
          }] 
        },
        options: { 
          plugins: { 
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              titleColor: '#e6eef8',
              bodyColor: '#e6eef8',
              borderColor: 'rgba(6,182,212,0.5)',
              borderWidth: 1
            }
          }, 
          scales: { 
            x: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            }, 
            y: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            } 
          }, 
          maintainAspectRatio: false,
          interaction: {
            intersect: false,
            mode: 'index'
          }
        }
      });
    }

    // Sources doughnut
    destroy(sourcesChart);
    if (sourcesRef.current) {
      const labels = ["Organic", "Paid", "Referral", "Direct"];
      const data = [55, 15, 18, 12];
      sourcesChart.current = new Chart(sourcesRef.current, {
        type: "doughnut",
        data: { 
          labels, 
          datasets: [{ 
            data, 
            backgroundColor: ["#10b981", "#f59e0b", "#6366f1", "#ef4444"],
            borderWidth: 2,
            borderColor: 'rgba(15, 23, 42, 0.8)',
            hoverOffset: 15
          }] 
        },
        options: { 
          plugins: { 
            legend: { 
              position: "bottom", 
              labels: { 
                color: "#9aa6bf",
                padding: 15,
                usePointStyle: true,
                pointStyle: 'circle'
              } 
            },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              titleColor: '#e6eef8',
              bodyColor: '#e6eef8',
              borderWidth: 1,
              callbacks: {
                label: function(context) {
                  const label = context.label || '';
                  const value = context.raw || 0;
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = Math.round((value / total) * 100);
                  return `${label}: ${value} (${percentage}%)`;
                }
              }
            }
          }, 
          maintainAspectRatio: false, 
          cutout: "50%",
          interaction: {
            intersect: false,
            mode: 'index'
          }
        }
      });
    }

    // Customers area
    destroy(customersChart);
    if (customersRef.current) {
      const labels = [...Array(12)].map((_, i) => new Date(2025, i).toLocaleString("en-US", { month: "short" }));
      const data = labels.map((_, i) => Math.round(10 + Math.random() * 150));
      customersChart.current = new Chart(customersRef.current, {
        type: "line",
        data: { 
          labels, 
          datasets: [{ 
            label: "New Customers", 
            data, 
            borderColor: "#06b6d4", 
            backgroundColor: "rgba(6,182,212,0.12)", 
            fill: true, 
            tension: 0.4,
            pointBackgroundColor: "#06b6d4",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }] 
        },
        options: { 
          plugins: { 
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              titleColor: '#e6eef8',
              bodyColor: '#e6eef8',
              borderColor: 'rgba(6,182,212,0.5)',
              borderWidth: 1
            }
          }, 
          scales: { 
            x: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            }, 
            y: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            } 
          }, 
          maintainAspectRatio: false,
          interaction: {
            intersect: false,
            mode: 'index'
          }
        }
      });
    }

    // Best products horizontal bar
    destroy(bestProductsChart);
    if (bestProductsRef.current) {
      const labels = ["Product A", "Product B", "Product C", "Product D", "Product E"];
      const data = [420, 360, 300, 220, 180];
      bestProductsChart.current = new Chart(bestProductsRef.current, {
        type: "bar",
        data: { 
          labels, 
          datasets: [{ 
            data, 
            backgroundColor: ["#8b5cf6", "#6366f1", "#4f46e5", "#4338ca", "#3730a3"], 
            borderRadius: 8,
            borderSkipped: false
          }] 
        },
        options: { 
          indexAxis: "y", 
          plugins: { 
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              titleColor: '#e6eef8',
              bodyColor: '#e6eef8',
              borderWidth: 1
            }
          }, 
          scales: { 
            x: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            }, 
            y: { 
              grid: { color: 'rgba(255,255,255,0.03)' },
              ticks: { color: "#9aa6bf" } 
            } 
          }, 
          maintainAspectRatio: false,
          interaction: {
            intersect: false,
            mode: 'index'
          }
        }
      });
    }

    return () => {
      destroy(revenueChart); destroy(ordersChart); destroy(sourcesChart); destroy(customersChart); destroy(bestProductsChart);
    };
  }, [reportType, period, dateFrom, dateTo]);

  // Export CSV (reports list)
  const handleExportCSV = () => {
    const rows = [
      ["Report ID", "Title", "Type", "Date", "Created By", "Status"],
      ...filtered.map(r => [r.id, r.title, r.type, r.date, r.createdBy, r.status])
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reports_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export PDF (improved with jsPDF)
  const handleExportPDF = () => {
    // Create a simple PDF using jsPDF (you'll need to install jsPDF)
    // For now, we'll create a text-based PDF
    const content = `Reports Export - ${new Date().toLocaleString()}\n\n` + 
      filtered.map(r => `${r.id} | ${r.title} | ${r.type} | ${r.date} | ${r.status}`).join("\n");
    
    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reports_${new Date().toISOString().slice(0,10)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    // Create a print-friendly version
    const printContent = document.querySelector('.reports-main').innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <div style="padding: 20px; background: white; color: black;">
        <h1>Reports - ${new Date().toLocaleDateString()}</h1>
        ${printContent}
      </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  // Create new report (mock)
  const generateReport = () => {
    const id = `R-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;
    const newR = { 
      id, 
      title: `${reportType === "All" ? "Custom" : reportType} Report ${id}`, 
      type: reportType === "All" ? "Custom" : reportType, 
      date: new Date().toISOString().slice(0,10), 
      createdBy: "You", 
      status: "Pending" 
    };
    setReports(prev => [newR, ...prev]);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    setReports(prev => prev.filter(r => r.id !== id));
  };

  // modal close
  const closeModal = () => setSelected(null);

  // Clear search
  const clearSearch = () => setSearch("");

  return (
    <div className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(s => !s)} />
      <Navbar onToggleSidebar={() => setSidebarOpen(s => !s)} isSidebarOpen={sidebarOpen} />

      <main className="reports-main">
        <header className="reports-header card">
          <div className="reports-title">
            <h2> Reports Overview</h2>
            <p className="muted">Generate, view and export business reports — choose period and filters.</p>
          </div>

          <div className="reports-actions">
            <div className="filters-inline">
              <div className="filter-group">
                <label>From</label>
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="filter-input" />
              </div>
              <div className="filter-group">
                <label>To</label>
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="filter-input" />
              </div>
              <div className="filter-group">
                <label>Type</label>
                <select value={reportType} onChange={e => setReportType(e.target.value)} className="filter-select">
                  {REPORT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label>Period</label>
                <select value={period} onChange={e => setPeriod(e.target.value)} className="filter-select">
                  {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="filter-group search-group">
                
                <div className="search-input-wrapper">
               
            
                
                </div>
              </div>
            </div>

            <div className="action-buttons">
              <button className="btn outline" onClick={handleExportCSV}><FaFileExport /> CSV</button>
              <button className="btn outline" onClick={handlePrint}><FaPrint /> Print</button>
              <button className="btn" onClick={() => { setReports(MOCK_REPORTS); }} title="Refresh"><FaRedo /></button>
            </div>
          </div>
        </header>

        {/* summary cards */}
      <section className="summary-cards">
  <div className="card summary">
    <div className="left">
      <div className="label">Total Revenue</div>
      <div className="value">$ { (123456 + Math.floor(Math.random()*90000)).toLocaleString() }</div>
    </div>
    <div className="icon icon-revenue"><FaDollarSign /></div>
  </div>

  <div className="card summary">
    <div className="left">
      <div className="label">Total Orders</div>
      <div className="value">{ Math.floor(5000 + Math.random()*2000) }</div>
    </div>
    <div className="icon icon-orders"><FaShoppingCart /></div>
  </div>

  <div className="card summary">
    <div className="left">
      <div className="label">New Customers</div>
      <div className="value">{ Math.floor(200 + Math.random()*400) }</div>
    </div>
    <div className="icon icon-customers"><FaUsers /></div>
  </div>

  <div className="card summary">
    <div className="left">
      <div className="label">Top Product</div>
      <div className="value">Product A</div>
    </div>
    <div className="icon icon-topproduct"><FaTrophy /></div>
  </div>

  <div className="card summary">
    <div className="left">
      <div className="label">Top Source</div>
      <div className="value">Organic</div>
    </div>
    <div className="icon icon-source"><FaGlobe /></div>
  </div>
</section>

        {/* charts grid */}
        <section className="charts-grid">
          <div className="chart-card">
            <h3>Revenue (last 12 months)</h3>
            <div className="chart-canvas"><canvas ref={revenueRef}></canvas></div>
          </div>

          <div className="chart-card">
            <h3>Orders (last 12 months)</h3>
            <div className="chart-canvas"><canvas ref={ordersRef}></canvas></div>
          </div>

          <div className="chart-card small">
            <h3>Income Sources</h3>
            <div className="chart-canvas small"><canvas ref={sourcesRef}></canvas></div>
          </div>

          <div className="chart-card">
            <h3>Customer Growth</h3>
            <div className="chart-canvas"><canvas ref={customersRef}></canvas></div>
          </div>

          <div className="chart-card">
            <h3>Best Products</h3>
            <div className="chart-canvas"><canvas ref={bestProductsRef}></canvas></div>
          </div>
        </section>

        {/* table */}
        <section className="table-section card">
          <div className="table-head">
            <h3>Reports</h3>
            <div className="muted small">{filtered.length} results</div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Created By</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(r => (
                  <tr key={r.id}>
                    <td className="mono">{r.id}</td>
                    <td>{r.title}</td>
                    <td><span className="tag">{r.type}</span></td>
                    <td>{r.date}</td>
                    <td>{r.createdBy}</td>
                    <td><span className={`status-pill ${r.status === "Completed" ? "done" : "pending"}`}>{r.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-icon" onClick={() => setSelected(r)} title="View"><FaEye/></button>
                        <button className="btn-icon danger" onClick={() => handleDelete(r.id)} title="Delete"><FaTrash/></button>
                        <button className="btn-icon" onClick={() => { /* trigger download single report */ alert("Download single report (mock)"); }} title="Download"><FaDownload/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-row">
            <div className="muted">Page {page} of {totalPages}</div>
            <div className="pagination-controls">
              <button className="btn outline small" disabled={page===1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
              <button className="btn outline small" disabled={page===totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
            </div>
          </div>
        </section>

        {/* modal viewer */}
        {selected && (
          <div className="modal-backdrop" role="dialog" onClick={closeModal}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h4>{selected.title}</h4>
                <div className="modal-actions">
                  <button className="btn outline" onClick={() => { alert("Export PDF (mock)"); }}><FaFilePdf/> Export</button>
                  <button className="btn" onClick={() => { alert("Download CSV (mock)"); }}><FaDownload/> CSV</button>
                  <button className="btn outline" onClick={closeModal}>Close</button>
                </div>
              </div>
              <div className="modal-body">
                <div className="modal-grid">
                  <div>
                    <p className="muted">Report ID</p>
                    <strong>{selected.id}</strong>
                    <p className="muted">Type</p>
                    <div>{selected.type}</div>
                    <p className="muted">Generated</p>
                    <div>{selected.date} • by {selected.createdBy}</div>
                  </div>

                  <div>
                    <p className="muted">Quick metrics</p>
                    <div className="metrics-grid">
                      <div className="metric-card"><div className="m-label">Revenue</div><div className="m-value">$ {Math.round(20000 + Math.random()*80000).toLocaleString()}</div></div>
                      <div className="metric-card"><div className="m-label">Orders</div><div className="m-value">{Math.floor(200 + Math.random()*1500)}</div></div>
                      <div className="metric-card"><div className="m-label">New Customers</div><div className="m-value">{Math.floor(5 + Math.random()*300)}</div></div>
                      <div className="metric-card"><div className="m-label">Conversion</div><div className="m-value">{Math.floor(1 + Math.random()*15)}%</div></div>
                    </div>
                  </div>
                </div>

                <div style={{marginTop:16}}>
                  <h5>Notes & Summary</h5>
                  <p className="muted">This is a mocked report summary — replace with server data. Charts shown on the dashboard reflect the metrics used here.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}