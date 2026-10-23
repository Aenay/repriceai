import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./EstimateDetail.css";

const CONDITION_COLORS = {
  "like new": "#10b981",
  "good": "#6366f1",
  "fair": "#f59e0b",
  "poor": "#ef4444",
};

const CAT_ICONS = { smartphone: "📱", laptop: "💻", camera: "📷" };

function formatPrice(n) {
  return new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(n);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function ListSection({ title, items, variant }) {
  if (!items || items.length === 0) return null;

  const icons = {
    raises: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="18 15 12 9 6 15"/>
      </svg>
    ),
    lowers: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    ),
    tips: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  };

  return (
    <div className={`ed-list ed-list--${variant}`}>
      <h3 className="ed-list-title">
        <span className={`ed-list-icon ed-list-icon--${variant}`}>{icons[variant]}</span>
        {title}
      </h3>
      <ul className="ed-list-items">
        {items.map((item, i) => (
          <li key={i} className="ed-list-item">
            <span className={`ed-list-bullet ed-list-bullet--${variant}`} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ComparableListings({ est }) {
  const [listings, setListings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!est) return;
    supabase
      .from("comparable_listings")
      .select("price, condition, source, listed_at")
      .eq("category", est.category)
      .ilike("brand", est.brand)
      .ilike("model", est.model)
      .limit(5)
      .then(({ data }) => {
        setListings(data ?? []);
        setLoading(false);
      });
  }, [est]);

  if (loading) {
    return (
      <div className="card ed-comparable">
        <h2 className="ed-section-title">Market Comparison</h2>
        <div className="skeleton" style={{ height: 80, marginTop: 12 }} />
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="card ed-comparable">
        <h2 className="ed-section-title">Market Comparison</h2>
        <div className="ed-no-listings">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--clr-text-muted)" }}>
            <path d="M3 3h2l.4 2M7 13h10l4-8H5.4"/><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          </svg>
          <p>No comparable listings available yet.</p>
          <p className="text-sm text-muted">We'll add market data as it becomes available.</p>
        </div>
      </div>
    );
  }

  const maxPrice = Math.max(...listings.map((l) => l.price), est.estimated_price);

  return (
    <div className="card ed-comparable">
      <h2 className="ed-section-title">Market Comparison</h2>
      <div className="ed-compare-list">
        {/* AI Estimate */}
        <div className="ed-compare-row ed-compare-row--ai">
          <div className="ed-compare-label">
            <span className="badge badge-primary">AI Estimate</span>
          </div>
          <div className="ed-compare-bar-wrap">
            <div className="ed-compare-bar" style={{ width: `${(est.estimated_price / maxPrice) * 100}%`, background: "var(--grad-primary)" }} />
          </div>
          <div className="ed-compare-price text-gradient">{formatPrice(est.estimated_price)} ฿</div>
        </div>
        {listings.map((l, i) => (
          <div key={i} className="ed-compare-row">
            <div className="ed-compare-label">
              <span className="badge badge-cyan" style={{ fontSize: "0.7rem" }}>{l.condition || "—"}</span>
              {l.source && <span className="ed-compare-source">{l.source}</span>}
            </div>
            <div className="ed-compare-bar-wrap">
              <div className="ed-compare-bar" style={{ width: `${(l.price / maxPrice) * 100}%`, background: "rgba(6,182,212,0.5)" }} />
            </div>
            <div className="ed-compare-price">{formatPrice(l.price)} ฿</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EstimateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [est, setEst] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("estimates")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) setError("Estimate not found.");
        else setEst(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="container-md">
          <div style={{ paddingTop: 40 }}>
            <div className="skeleton" style={{ height: 36, width: 240, marginBottom: 32 }} />
            <div className="skeleton" style={{ height: 240, borderRadius: "var(--radius-xl)" }} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="container-md" style={{ paddingTop: 60, textAlign: "center" }}>
          <h1 style={{ fontSize: "3rem" }}>404</h1>
          <p className="text-muted">{error}</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 24 }}>New Estimate</Link>
        </div>
      </div>
    );
  }

  const rangePct = ((est.estimated_price - est.min_price) / (est.max_price - est.min_price)) * 100;
  const condColor = CONDITION_COLORS[est.condition] || "var(--clr-primary)";

  return (
    <div className="page">
      <div className="container-md">
        {/* Back */}
        <div className="ed-back animate-fade-up">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Back
          </button>
          <div className="ed-breadcrumb">
            <Link to="/history" className="text-muted" style={{ fontSize: "0.875rem" }}>History</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--clr-text-muted)" }}>
              <polyline points="9 18 15 12 9 6"/>
            </svg>
            <span style={{ fontSize: "0.875rem", color: "var(--clr-text-secondary)" }}>#{id}</span>
          </div>
        </div>

        {/* Hero Price Card */}
        <div className="card ed-hero animate-fade-up delay-1">
          <div className="ed-hero-top">
            <div className="ed-device-info">
              <span className="ed-device-icon">{CAT_ICONS[est.category] || "📦"}</span>
              <div>
                <h1 className="ed-device-name">{est.brand} {est.model}</h1>
                <div className="ed-device-meta">
                  <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>{est.category}</span>
                  <span className="badge" style={{ background: `${condColor}20`, color: condColor, borderColor: `${condColor}40`, textTransform: "capitalize" }}>
                    {est.condition}
                  </span>
                  <span className="text-muted text-sm">
                    {est.age_years} {est.age_years == 1 ? "year" : "years"} old
                  </span>
                </div>
              </div>
            </div>
            <div className="ed-date">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {formatDate(est.created_at)}
            </div>
          </div>

          <div className="divider" />

          <div className="ed-price-section">
            <div className="ed-price-label">Estimated Resale Price</div>
            <div className="price-main">{formatPrice(est.estimated_price)} ฿</div>

            <div className="ed-price-range">
              <div className="ed-range-labels">
                <div>
                  <div className="ed-range-label">Min</div>
                  <div className="ed-range-value ed-range-value--min">{formatPrice(est.min_price)} ฿</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="ed-range-label">Max</div>
                  <div className="ed-range-value ed-range-value--max">{formatPrice(est.max_price)} ฿</div>
                </div>
              </div>
              <div className="price-range-bar" style={{ marginTop: 8 }}>
                <div className="price-range-fill" style={{ left: 0, width: "100%" }} />
                <div
                  className="ed-price-dot"
                  style={{ left: `${rangePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="ed-disclaimer">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            This is an AI estimate only — not a guaranteed market price
          </div>
        </div>

        {/* AI Summary */}
        {est.summary && (
          <div className="card ed-summary animate-fade-up delay-2">
            <h2 className="ed-section-title">
              <span className="ed-ai-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>
              </span>
              AI Analysis
            </h2>
            <p className="ed-summary-text">{est.summary}</p>
          </div>
        )}

        {/* Factors */}
        <div className="ed-factors animate-fade-up delay-3">
          <ListSection title="What raises the price" items={est.raises_price} variant="raises" />
          <ListSection title="What lowers the price" items={est.lowers_price} variant="lowers" />
        </div>

        {/* Selling Tips */}
        {est.selling_tips?.length > 0 && (
          <div className="animate-fade-up delay-4">
            <ListSection title="Selling tips" items={est.selling_tips} variant="tips" />
          </div>
        )}

        {/* Comparable Listings */}
        <div className="animate-fade-up delay-5">
          <ComparableListings est={est} />
        </div>

        {/* Specs (if provided) */}
        {est.specs && (
          <div className="card animate-fade-up delay-5">
            <h2 className="ed-section-title">Specifications</h2>
            <p className="ed-specs">{est.specs}</p>
          </div>
        )}

        {/* Actions */}
        <div className="ed-actions animate-fade-up delay-5">
          <Link to="/" className="btn btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            New Estimate
          </Link>
          <Link to="/history" className="btn btn-ghost">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
            </svg>
            View History
          </Link>
        </div>
      </div>
    </div>
  );
}
