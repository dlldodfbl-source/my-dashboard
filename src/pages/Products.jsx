import React, { useEffect, useRef, useState } from "react";
import { FaPlus, FaDownload, FaSearch, FaBoxOpen, FaSortAmountDownAlt, FaEdit, FaTrash, FaEye, FaChartPie, FaChartBar, FaMoneyBillWave, FaExclamationTriangle } from "react-icons/fa";
import Chart from "chart.js/auto";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./Products.css";

const MOCK_PRODUCTS = [
  { id: "P-001", name: "iPhone 15 Pro", category: "Electronics", price: 999, stock: 20, added: "2025-02-10" },
  { id: "P-002", name: "MacBook Air M2", category: "Electronics", price: 1299, stock: 8, added: "2025-01-05" },
  { id: "P-003", name: "Designer Leather Jacket", category: "Fashion", price: 299, stock: 0, added: "2024-11-22" },
  { id: "P-004", name: "Smart Coffee Maker", category: "Home", price: 189, stock: 45, added: "2025-03-01" },
  { id: "P-005", name: "Wireless Gaming Mouse", category: "Accessories", price: 79, stock: 120, added: "2025-04-10" },
  { id: "P-006", name: "4K Smart TV", category: "Electronics", price: 799, stock: 15, added: "2025-03-15" },
  { id: "P-007", name: "Running Shoes", category: "Fashion", price: 129, stock: 3, added: "2025-04-05" },
  { id: "P-008", name: "Bluetooth Speaker", category: "Accessories", price: 89, stock: 67, added: "2025-02-28" },
];

const CATEGORIES = ["All", "Electronics", "Fashion", "Home", "Accessories"];

export default function ProductsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const PAGE_SIZE = 8;

  // charts refs
  const categoryChartRef = useRef(null);
  const stockChartRef = useRef(null);
  const priceChartRef = useRef(null);
  
  const categoryChartInstance = useRef(null);
  const stockChartInstance = useRef(null);
  const priceChartInstance = useRef(null);

  useEffect(() => {
    setProducts(MOCK_PRODUCTS);
  }, []);

  useEffect(() => {
    const filtered = applyFilters(products);

    // Products by Category - Pie Chart
    const byCat = CATEGORIES.slice(1).reduce((acc, cat) => {
      acc[cat] = filtered.filter(p => p.category === cat).length;
      return acc;
    }, {});
    
    if (categoryChartInstance.current) categoryChartInstance.current.destroy();
    if (categoryChartRef.current) {
      categoryChartInstance.current = new Chart(categoryChartRef.current, {
        type: "pie",
        data: {
          labels: Object.keys(byCat),
          datasets: [{
            data: Object.values(byCat),
            backgroundColor: ["#8B5CF6", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"],
            borderWidth: 2,
            borderColor: '#0F172A'
          }],
        },
        options: {
          plugins: { 
            legend: { 
              position: "bottom", 
              labels: { 
                color: "#cbd5e1",
                font: { size: 11 },
                padding: 15
              } 
            } 
          },
          maintainAspectRatio: false,
          cutout: '45%'
        },
      });
    }

    // Stock Levels - Horizontal Bar
    if (stockChartInstance.current) stockChartInstance.current.destroy();
    if (stockChartRef.current) {
      const sorted = [...filtered].sort((a, b) => b.stock - a.stock).slice(0, 6);
      stockChartInstance.current = new Chart(stockChartRef.current, {
        type: "bar",
        data: {
          labels: sorted.map(s => s.name.length > 12 ? s.name.substring(0,12)+'...' : s.name),
          datasets: [{
            label: "Stock Quantity",
            data: sorted.map(s => s.stock),
            backgroundColor: sorted.map(p => 
              p.stock === 0 ? '#EF4444' : 
              p.stock <= 10 ? '#F59E0B' : '#10B981'
            ),
            borderRadius: 6,
            borderWidth: 0
          }],
        },
        options: {
          indexAxis: "y",
          plugins: { legend: { display: false } },
          maintainAspectRatio: false,
          scales: {
            x: { 
              ticks: { color: "#cbd5e1", font: { size: 10 } },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
            y: { 
              ticks: { color: "#cbd5e1", font: { size: 10 } },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
          },
        },
      });
    }

    // Price Distribution - Bar Chart
    if (priceChartInstance.current) priceChartInstance.current.destroy();
    if (priceChartRef.current) {
      const priceRanges = [
        { range: '$0-100', min: 0, max: 100 },
        { range: '$100-300', min: 100, max: 300 },
        { range: '$300-500', min: 300, max: 500 },
        { range: '$500-1000', min: 500, max: 1000 },
        { range: '$1000+', min: 1000, max: Infinity }
      ];
      
      const priceData = priceRanges.map(range => 
        filtered.filter(p => p.price >= range.min && p.price < range.max).length
      );

      priceChartInstance.current = new Chart(priceChartRef.current, {
        type: "bar",
        data: {
          labels: priceRanges.map(r => r.range),
          datasets: [{
            label: "Products",
            data: priceData,
            backgroundColor: ["#06B6D4", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444"],
            borderRadius: 8,
            borderWidth: 0
          }],
        },
        options: {
          plugins: { legend: { display: false } },
          maintainAspectRatio: false,
          scales: {
            x: { 
              ticks: { color: "#cbd5e1", font: { size: 10 } },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
            y: { 
              ticks: { color: "#cbd5e1", font: { size: 10 } },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
          },
        },
      });
    }

    return () => {
      if (categoryChartInstance.current) categoryChartInstance.current.destroy();
      if (stockChartInstance.current) stockChartInstance.current.destroy();
      if (priceChartInstance.current) priceChartInstance.current.destroy();
    };
  }, [products, search, category, stockFilter, priceMin, priceMax, dateFrom, dateTo]);

  function applyFilters(list) {
    let filtered = [...list];
    
    // Apply search filter only if search term exists
    if (search) {
      filtered = filtered.filter(p => 
        `${p.name} ${p.id}`.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Apply other filters
    if (category !== "All") {
      filtered = filtered.filter(p => p.category === category);
    }
    
    if (stockFilter === "In") {
      filtered = filtered.filter(p => p.stock > 0);
    } else if (stockFilter === "Low") {
      filtered = filtered.filter(p => p.stock > 0 && p.stock <= 10);
    } else if (stockFilter === "Out") {
      filtered = filtered.filter(p => p.stock <= 0);
    }
    
    if (priceMin) {
      filtered = filtered.filter(p => Number(p.price) >= Number(priceMin));
    }
    
    if (priceMax) {
      filtered = filtered.filter(p => Number(p.price) <= Number(priceMax));
    }
    
    if (dateFrom) {
      filtered = filtered.filter(p => new Date(p.added) >= new Date(dateFrom));
    }
    
    if (dateTo) {
      filtered = filtered.filter(p => new Date(p.added) <= new Date(dateTo));
    }
    
    return filtered;
  }

  const filteredProducts = applyFilters(products);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const displayed = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Calculate stats based on ALL products (not filtered)
  const stats = {
    total: products.length,
    inStock: products.filter(p=>p.stock>0).length,
    outStock: products.filter(p=>p.stock<=0).length,
    lowStock: products.filter(p=>p.stock>0 && p.stock<=10).length,
    avgPrice: products.length > 0 
  ? Math.round(products.reduce((s,p)=>s + Number(p.price), 0) / products.length)
  : 0
  };
// Add this function in your ProductsPage component
const handleDeleteProduct = (productId) => {
  if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
    setProducts(prev => prev.filter(p => p.id !== productId));
    // If the deleted product was being viewed or edited, close the modals
    if (viewProduct?.id === productId) setViewProduct(null);
    if (editingProduct?.id === productId) setModalOpen(false);
  }
};
  const handleExportCSV = () => {
    const rows = [
      ["Product ID", "Name", "Category", "Price", "Stock", "Added"],
      ...filteredProducts.map(p => [p.id, p.name, p.category, p.price, p.stock, p.added])
    ];
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setModalOpen(true);
  };

  const openViewModal = (p) => {
    setViewProduct(p);
  };

  const handleSaveProduct = (formData) => {
  if (editingProduct) {
    setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...formData } : p));
  } else {
    const newP = { 
      id: `P-${String(Math.floor(Math.random()*9000)+1000).padStart(3,'0')}`, 
      ...formData, 
      added: formData.added || new Date().toISOString().slice(0,10)
    };
    setProducts(prev => [newP, ...prev]);
    console.log("✅ Added:", newP);
  }
  setModalOpen(false);
};


  return (
    <div className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(s => !s)} />
      <Navbar onToggleSidebar={() => setSidebarOpen(s => !s)} isSidebarOpen={sidebarOpen} />

      <main className={`products-main ${sidebarOpen ? '' : 'sidebar-closed'}`}>

        <header className="products-header">
          <div className="title-block">
            <h2>🛍 Product Management</h2>
            <p className="muted small">Manage your product inventory with advanced filters and analytics</p>
          </div>

          <div className="header-actions">
            <button className="btn outline small export-btn" onClick={handleExportCSV}>
              <FaDownload /> Export CSV
            </button>
            <button className="btn primary-gradient add-btn" onClick={openAddModal}>
              <FaPlus /> Add New Product
            </button>
          </div>
        </header>

        {/* filters */}
        <section className="products-filters card">
          <div className="product-search-wrapper">
  <FaSearch className="search-icon" />
  <input
    className="search-input-v2"
    placeholder="Search products..."
    value={search}
    onChange={e => setSearch(e.target.value)}
    onKeyPress={(e) => { if(e.key === 'Enter') setPage(1); }}
  />
</div>

            <select className="filter-select" value={category} onChange={e=>{setCategory(e.target.value); setPage(1);}}>
              {CATEGORIES.map(c=> <option key={c} value={c}>{c}</option>)}
            </select>

            <select className="filter-select" value={stockFilter} onChange={e=>{setStockFilter(e.target.value); setPage(1);}}>
              <option value="All">All Stock</option>
              <option value="In">In Stock</option>
              <option value="Low">Low Stock</option>
              <option value="Out">Out of Stock</option>
            </select>
         

          <div className="filter-right">
            <input className="filter-input small" placeholder="Min $" value={priceMin} onChange={e=>{setPriceMin(e.target.value); setPage(1);}} type="number" />
            <input className="filter-input small" placeholder="Max $" value={priceMax} onChange={e=>{setPriceMax(e.target.value); setPage(1);}} type="number" />
            <input className="filter-input small" type="date" value={dateFrom} onChange={e=>{setDateFrom(e.target.value); setPage(1);}} />
            <input className="filter-input small" type="date" value={dateTo} onChange={e=>{setDateTo(e.target.value); setPage(1);}} />
            <button className="btn outline small reset-btn" onClick={() => { 
              setSearch(""); setCategory("All"); setStockFilter("All"); 
              setPriceMin(""); setPriceMax(""); setDateFrom(""); setDateTo(""); 
              setPage(1);
            }}>
              Clear Filters
            </button>
          </div>
        </section>

        {/* stats cards */}
  {/* Products Stats V2 */}
<section className="products-stats-v2">
  <div className="product-card card-total">
    <div className="product-icon icon-total"><FaBoxOpen /></div>
    <div className="product-info">
      <h4>Total Products</h4>
      <p className="product-number">{stats.total}</p>
    </div>
  </div>

  <div className="product-card card-instock">
    <div className="product-icon icon-instock"><FaSortAmountDownAlt /></div>
    <div className="product-info">
      <h4>In Stock</h4>
      <p className="product-number">{stats.inStock}</p>
    </div>
  </div>

  <div className="product-card card-lowstock">
    <div className="product-icon icon-lowstock"><FaExclamationTriangle /></div>
    <div className="product-info">
      <h4>Low Stock</h4>
      <p className="product-number">{stats.lowStock}</p>
    </div>
  </div>

  <div className="product-card card-price">
    <div className="product-icon icon-price"><FaMoneyBillWave /></div>
    <div className="product-info">
      <h4>Avg Price</h4>
      <p className="product-number">${stats.avgPrice}</p>
    </div>
  </div>
</section>

{/* Product Search */}

        {/* charts */}
        <section className="products-charts">
          <div className="chart-card">
            <div className="chart-header">
              <FaChartPie className="chart-icon" />
              <h3>Products by Category</h3>
            </div>
            <div className="chart-canvas">
              <canvas ref={categoryChartRef}></canvas>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <FaChartBar className="chart-icon" />
              <h3>Stock Levels</h3>
            </div>
            <div className="chart-canvas">
              <canvas ref={stockChartRef}></canvas>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <FaMoneyBillWave className="chart-icon" />
              <h3>Price Distribution</h3>
            </div>
            <div className="chart-canvas">
              <canvas ref={priceChartRef}></canvas>
            </div>
          </div>
        </section>

        {/* products table */}
        <section className="table-section products-table-section card">
          <div className="table-header">
            <h3>📦 Products Inventory</h3>
            <div className="table-actions">
              <span className="muted small">Showing {displayed.length} of {filteredProducts.length} products</span>
            </div>
          </div>
          
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((p) => (
                  <tr key={p.id}>
                    <td className="product-id">{p.id}</td>
                    <td>
                      <div className="product-info">
                        <div className="product-thumb">
                          <FaBoxOpen className="fallback-icon" />
                        </div>
                        <div className="product-details">
                          <div className="product-name">{p.name}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="category-tag">{p.category}</span></td>
                    <td className="price-cell">${p.price}</td>
                    <td className="stock-cell">{p.stock}</td>
                    <td>
                      <span className={`status-pill ${p.stock === 0 ? "out" : p.stock <= 10 ? "low" : "in"}`}>
                        {p.stock === 0 ? "Out of Stock" : p.stock <= 10 ? "Low Stock" : "In Stock"}
                      </span>
                    </td>
                    <td>{p.added}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon view-btn" title="View" onClick={()=>openViewModal(p)}>
                          <FaEye />
                        </button>
                        <button className="btn-icon edit-btn" onClick={()=>openEditModal(p)} title="Edit">
                          <FaEdit />
                        </button>
                        <button className="btn-icon delete-btn" onClick={() => handleDeleteProduct(p.id)} title="Delete">
  <FaTrash />
</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* pagination */}
          <div className="pagination-row">
            <div className="muted small">
              Page {page} of {totalPages} • {filteredProducts.length} total products
            </div>
            <div className="pagination-controls">
              <button className="btn outline small" disabled={page===1} onClick={()=>setPage(p=>Math.max(1,p-1))}>
                Previous
              </button>
              <button className="btn outline small" disabled={page===totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>
                Next
              </button>
            </div>
          </div>
        </section>

        {/* modal add/edit */}
        {modalOpen && (
          <ProductModal
            initial={editingProduct}
            onClose={() => setModalOpen(false)}
            onSave={(form) => handleSaveProduct(form)}
          />
        )}

        {/* modal view */}
        {viewProduct && (
          <ViewProductModal
            product={viewProduct}
            onClose={() => setViewProduct(null)}
          />
        )}
      </main>
    </div>
  );
}

function ProductModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    category: initial?.category || "Electronics",
    price: initial?.price || "",
    stock: initial?.stock || "",
    description: initial?.description || "",
    added: initial?.added || new Date().toISOString().slice(0,10),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) return alert("Please fill all required fields");
    onSave({ ...form });
  };

  return (
    <div className="modal-backdrop" role="dialog">
      <div className="modal-card">
        <div className="modal-head">
          <h4>{initial ? "✏ Edit Product" : "➕ Add New Product"}</h4>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="modal-grid">
            <div className="form-section">
              <label className="form-label">Product Name *</label>
              <input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />

              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows="3" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />

              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                {["Electronics", "Fashion", "Home", "Accessories"].map(c=> <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-section">
              <label className="form-label">Price ($) *</label>
              <input type="number" className="form-input" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} />

              <label className="form-label">Stock Quantity *</label>
              <input className="form-input" value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} type="number" />

              <label className="form-label">Added Date</label>
              <input type="date" className="form-input" value={form.added} onChange={e=>setForm(f=>({...f,added:e.target.value}))} />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn outline cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary-gradient save-btn">
              {initial ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ViewProductModal({ product, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog">
      <div className="modal-card">
        <div className="modal-head">
          <h4>👁 View Product</h4>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="product-view-grid">
            <div className="view-section">
              <div className="view-field">
                <label>Product ID</label>
                <div className="view-value">{product.id}</div>
              </div>
              <div className="view-field">
                <label>Product Name</label>
                <div className="view-value">{product.name}</div>
              </div>
              <div className="view-field">
                <label>Category</label>
                <div className="view-value">
                  <span className="category-tag">{product.category}</span>
                </div>
              </div>
            </div>
            
            <div className="view-section">
              <div className="view-field">
                <label>Price</label>
                <div className="view-value price-cell">${product.price}</div>
              </div>
              <div className="view-field">
                <label>Stock Quantity</label>
                <div className="view-value stock-cell">{product.stock}</div>
              </div>
              <div className="view-field">
                <label>Status</label>
                <div className="view-value">
                  <span className={`status-pill ${product.stock === 0 ? "out" : product.stock <= 10 ? "low" : "in"}`}>
                    {product.stock === 0 ? "Out of Stock" : product.stock <= 10 ? "Low Stock" : "In Stock"}
                  </span>
                </div>
              </div>
              <div className="view-field">
                <label>Added Date</label>
                <div className="view-value">{product.added}</div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn outline cancel-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}