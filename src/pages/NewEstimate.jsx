import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./NewEstimate.css";

const CATEGORIES = [
  { value: "smartphone", label: "Smartphone", icon: "📱" },
  { value: "laptop", label: "Laptop", icon: "💻" },
  { value: "camera", label: "Camera", icon: "📷" },
];

const CONDITIONS = [
  { value: "like new", label: "Like New", desc: "Barely used, minimal wear", color: "#10b981" },
  { value: "good", label: "Good", desc: "Minor scratches, fully functional", color: "#6366f1" },
  { value: "fair", label: "Fair", desc: "Visible wear, works correctly", color: "#f59e0b" },
  { value: "poor", label: "Poor", desc: "Heavy wear, may have issues", color: "#ef4444" },
];

const CONDITION_EMOJIS = { "like new": "✨", "good": "👍", "fair": "🔸", "poor": "⚠️" };

export default function NewEstimate() {
  const [form, setForm] = useState({
    category: "smartphone",
    brand: "",
    model: "",
    age_years: 1,
    condition: "good",
    specs: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.functions.invoke("estimate-price", {
        body: { ...form, age_years: Number(form.age_years) },
      });

      if (error || data?.error) {
        throw new Error(data?.error || error?.message || "Could not get an estimate");
      }
      navigate(`/estimate/${data.id}`);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const selectedCondition = CONDITIONS.find((c) => c.value === form.condition);

  return (
    <div className="page">
      <div className="container-md">
        {/* Header */}
        <div className="page-header animate-fade-up">
          <div className="ne-header">
            <div className="ne-header-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </div>
            <div>
              <h1 className="page-title">New Price Estimate</h1>
              <p className="page-subtitle">Get an AI-powered resale value for your device</p>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="ne-form">
          {/* Category Selection */}
          <div className="card animate-fade-up delay-1">
            <h2 className="ne-section-title">
              <span className="ne-step">1</span>
              Select Category
            </h2>
            <div className="ne-categories">
              {CATEGORIES.map((cat) => (
                <label
                  key={cat.value}
                  className={`ne-category-btn${form.category === cat.value ? " ne-category-btn--active" : ""}`}
                  htmlFor={`cat-${cat.value}`}
                >
                  <input
                    type="radio"
                    id={`cat-${cat.value}`}
                    name="category"
                    value={cat.value}
                    checked={form.category === cat.value}
                    onChange={set("category")}
                    className="sr-only"
                  />
                  <span className="ne-category-icon">{cat.icon}</span>
                  <span className="ne-category-label">{cat.label}</span>
                  {form.category === cat.value && (
                    <span className="ne-category-check">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="card animate-fade-up delay-2">
            <h2 className="ne-section-title">
              <span className="ne-step">2</span>
              Product Details
            </h2>
            <div className="ne-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="brand">
                  Brand <span className="required">*</span>
                </label>
                <input
                  id="brand"
                  type="text"
                  className="form-input"
                  placeholder={
                    form.category === "smartphone" ? "e.g. Apple, Samsung" :
                    form.category === "laptop" ? "e.g. Lenovo, Dell, Apple" :
                    "e.g. Sony, Canon, Nikon"
                  }
                  value={form.brand}
                  onChange={set("brand")}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="model">
                  Model <span className="required">*</span>
                </label>
                <input
                  id="model"
                  type="text"
                  className="form-input"
                  placeholder={
                    form.category === "smartphone" ? "e.g. iPhone 15 Pro" :
                    form.category === "laptop" ? "e.g. ThinkPad E14" :
                    "e.g. A7 IV"
                  }
                  value={form.model}
                  onChange={set("model")}
                  required
                />
              </div>
            </div>

            <div className="form-group mt-4">
              <label className="form-label" htmlFor="age">
                Age (years) <span className="required">*</span>
              </label>
              <div className="ne-age-wrap">
                <input
                  id="age"
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={form.age_years}
                  onChange={set("age_years")}
                  className="ne-age-slider"
                />
                <div className="ne-age-display">
                  <span className="ne-age-value">{form.age_years}</span>
                  <span className="ne-age-unit">{Number(form.age_years) === 1 ? "year" : "years"}</span>
                </div>
              </div>
              <div className="ne-age-marks">
                {[0, 2, 4, 6, 8, 10].map((v) => (
                  <span key={v} className="ne-age-mark">{v}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Condition */}
          <div className="card animate-fade-up delay-3">
            <h2 className="ne-section-title">
              <span className="ne-step">3</span>
              Device Condition
            </h2>
            <div className="ne-conditions">
              {CONDITIONS.map((cond) => (
                <label
                  key={cond.value}
                  className={`ne-condition-btn${form.condition === cond.value ? " ne-condition-btn--active" : ""}`}
                  htmlFor={`cond-${cond.value}`}
                  style={{ "--cond-color": cond.color }}
                >
                  <input
                    type="radio"
                    id={`cond-${cond.value}`}
                    name="condition"
                    value={cond.value}
                    checked={form.condition === cond.value}
                    onChange={set("condition")}
                    className="sr-only"
                  />
                  <div className="ne-condition-header">
                    <span className="ne-condition-emoji">{CONDITION_EMOJIS[cond.value]}</span>
                    <span className="ne-condition-name">{cond.label}</span>
                    {form.condition === cond.value && (
                      <span className="ne-condition-check">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </span>
                    )}
                  </div>
                  <p className="ne-condition-desc">{cond.desc}</p>
                </label>
              ))}
            </div>
          </div>

          {/* Specs */}
          <div className="card animate-fade-up delay-4">
            <h2 className="ne-section-title">
              <span className="ne-step">4</span>
              Specifications
              <span className="ne-optional">Optional</span>
            </h2>
            <div className="form-group">
              <textarea
                id="specs"
                className="form-textarea"
                placeholder={
                  form.category === "smartphone"
                    ? "e.g. 256GB storage, 8GB RAM, color: Midnight Black, battery health: 87%, includes original box"
                    : form.category === "laptop"
                    ? "e.g. Intel Core i7, 16GB RAM, 512GB SSD, 14-inch FHD display, Windows 11"
                    : "e.g. 24MP sensor, 4K video, includes 24-70mm kit lens, 2 batteries, original box"
                }
                value={form.specs}
                onChange={set("specs")}
                rows={4}
              />
              <p className="text-sm text-muted mt-1">
                More detail = more accurate estimate. Include storage, RAM, battery health, accessories, etc.
              </p>
            </div>
          </div>

          {/* Summary & Submit */}
          <div className="card ne-summary-card animate-fade-up delay-5">
            <div className="ne-summary">
              <div className="ne-summary-item">
                <span className="ne-summary-label">Category</span>
                <span className="ne-summary-value">
                  {CATEGORIES.find((c) => c.value === form.category)?.icon}{" "}
                  {CATEGORIES.find((c) => c.value === form.category)?.label}
                </span>
              </div>
              {form.brand && (
                <div className="ne-summary-item">
                  <span className="ne-summary-label">Device</span>
                  <span className="ne-summary-value">{form.brand} {form.model || "–"}</span>
                </div>
              )}
              <div className="ne-summary-item">
                <span className="ne-summary-label">Age</span>
                <span className="ne-summary-value">{form.age_years} {Number(form.age_years) === 1 ? "year" : "years"}</span>
              </div>
              <div className="ne-summary-item">
                <span className="ne-summary-label">Condition</span>
                <span className="ne-summary-value" style={{ color: selectedCondition?.color }}>
                  {CONDITION_EMOJIS[form.condition]} {selectedCondition?.label}
                </span>
              </div>
            </div>

            {error && (
              <div className="alert alert-error mt-4" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {loading && (
              <div className="ne-ai-thinking">
                <div className="ne-ai-dots">
                  <span /><span /><span />
                </div>
                <p>AI is analyzing your device…</p>
                <p className="text-sm text-muted">This may take 5–15 seconds</p>
              </div>
            )}

            <button
              type="submit"
              id="estimate-submit-btn"
              className={`btn btn-primary btn-lg w-full${loading ? " btn-loading" : ""}`}
              disabled={loading}
            >
              {!loading && (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                  </svg>
                  Get AI Price Estimate
                </>
              )}
            </button>

            <p className="ne-disclaimer">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              AI estimate only — not a guaranteed market price
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
