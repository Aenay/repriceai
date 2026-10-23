import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./History.css";

const CAT_ICONS = { smartphone: "📱", laptop: "💻", camera: "📷" };
const CONDITION_COLORS = {
  "like new": "#10b981",
  "good": "#6366f1",
  "fair": "#f59e0b",
  "poor": "#ef4444",
};

function formatPrice(n) {
  return new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(n);
}

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now - d;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today, " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function History() {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  const fetchEstimates = async () => {
    const { data } = await supabase
      .from("estimates")
      .select("id, brand, model, category, condition, estimated_price, min_price, max_price, age_years, created_at")
      .order("created_at", { ascending: false });
    setEstimates(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchEstimates();
  }, []);

  async function handleDelete(e, id) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this estimate?")) return;
    setDeleting(id);
    await supabase.from("estimates").delete().eq("id", id);
    setEstimates((prev) => prev.filter((e) => e.id !== id));
    setDeleting(null);
  }

  const filtered = filter === "all" ? estimates : estimates.filter((e) => e.category === filter);

  return (
    <div className="page">
      <div className="container-md">
        {/* Header */}
        <div className="page-header animate-fade-up">
          <div className="hist-header">
            <div>
              <h1 className="page-title">Estimate History</h1>
              <p className="page-subtitle">
                {estimates.length === 0 ? "No estimates yet" :
                 `${estimates.length} estimate${estimates.length !== 1 ? "s" : ""} saved`}
              </p>
            </div>
            <Link to="/" className="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
              New Estimate
            </Link>
          </div>
        </div>

        {/* Filters */}
        {estimates.length > 0 && (
          <div className="hist-filters animate-fade-up delay-1">
            {["all", "smartphone", "laptop", "camera"].map((f) => (
              <button
                key={f}
                className={`hist-filter-btn${filter === f ? " hist-filter-btn--active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : `${CAT_ICONS[f]} ${f.charAt(0).toUpperCase() + f.slice(1)}`}
                <span className="hist-filter-count">
                  {f === "all" ? estimates.length : estimates.filter((e) => e.category === f).length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="hist-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: 140, borderRadius: "var(--radius-xl)" }} />
            ))}
          </div>
        ) : estimates.length === 0 ? (
          <div className="hist-empty animate-scale-in">
            <div className="hist-empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>
              </svg>
            </div>
            <h2>No estimates yet</h2>
            <p>Get your first AI-powered price estimate to see it here.</p>
            <Link to="/" className="btn btn-primary btn-lg">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
              Get First Estimate
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="hist-empty animate-scale-in">
            <p>No {filter} estimates found.</p>
            <button className="btn btn-ghost" onClick={() => setFilter("all")}>Show all</button>
          </div>
        ) : (
          <div className="hist-grid">
            {filtered.map((est, i) => {
              const condColor = CONDITION_COLORS[est.condition] || "var(--clr-primary)";
              return (
                <Link
                  key={est.id}
                  to={`/estimate/${est.id}`}
                  className={`hist-card animate-fade-up delay-${Math.min(i + 1, 5)}`}
                >
                  <div className="hist-card-inner">
                    <div className="hist-card-left">
                      <div className="hist-cat-icon">
                        {CAT_ICONS[est.category] || "📦"}
                      </div>
                      <div className="hist-card-info">
                        <h3 className="hist-device-name">{est.brand} {est.model}</h3>
                        <div className="hist-meta">
                          <span
                            className="badge"
                            style={{
                              background: `${condColor}20`,
                              color: condColor,
                              borderColor: `${condColor}40`,
                              textTransform: "capitalize",
                              fontSize: "0.7rem",
                            }}
                          >
                            {est.condition}
                          </span>
                          <span className="hist-age">
                            {est.age_years} {est.age_years == 1 ? "yr" : "yrs"}
                          </span>
                          <span className="hist-date">{formatDate(est.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="hist-card-right">
                      <div className="hist-price">{formatPrice(est.estimated_price)} ฿</div>
                      <div className="hist-range">
                        {formatPrice(est.min_price)} – {formatPrice(est.max_price)} ฿
                      </div>
                      <button
                        className={`btn btn-danger btn-sm hist-delete${deleting === est.id ? " btn-loading" : ""}`}
                        onClick={(e) => handleDelete(e, est.id)}
                        disabled={deleting === est.id}
                        title="Delete estimate"
                        aria-label="Delete estimate"
                      >
                        {deleting !== est.id && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="hist-price-bar">
                    <div
                      className="hist-price-fill"
                      style={{
                        left: `${(est.min_price / est.max_price) * 60}%`,
                        width: `${((est.estimated_price - est.min_price) / est.max_price) * 100}%`,
                        minWidth: "20%",
                      }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
