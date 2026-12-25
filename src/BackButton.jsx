import React from "react";

export default function BackButton({ onClick, label = "Back" }) {
  return (
    <button
      type="button"
      className="app-back-button"
      onClick={onClick}
      aria-label="Go to previous page"
    >
      <span aria-hidden="true">←</span>
      {label}
    </button>
  );
}
