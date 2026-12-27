import React from "react";

export default function Stat({ label, value, onClick }) {
  return onClick ? (
    <button type="button" className="stat stat-action" onClick={onClick} aria-label={label + " की पूरी सूची खोलें"}>
      <small>{label}</small>
      <strong>{value}</strong>
      <span className="stat-open-hint">पूरी सूची देखें ›</span>
    </button>
  ) : (
    <div className="stat">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}
