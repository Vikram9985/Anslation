import React from "react";

export default function Toggle({ checked, onChange, label, id }) {
  return (
    <label className="row" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
