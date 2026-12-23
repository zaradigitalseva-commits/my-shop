import React from "react";

export default function BackButton({ onClick, label = "वापस" }) {
  return (
    <button
      type="button"
      className="app-back-button"
      onClick={onClick}
      aria-label="पिछले पेज पर वापस जाएँ"
    >
      <span aria-hidden="true">←</span>
      {label}
    </button>
  );
}
