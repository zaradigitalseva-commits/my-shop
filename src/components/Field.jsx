import React from "react";

export default function Field({ label, value, onChange, type = "text", required = false }) {
  return (
    <label>
      {label}
      <input
        type={type}
        step={type === "number" ? "any" : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
        required={required}
        min={type === "number" ? "0" : undefined}
      />
    </label>
  );
}
