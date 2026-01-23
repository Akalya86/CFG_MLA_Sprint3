import React from "react";
import "./InlineField.css";

export default function InlineField({
  label,
  value,
  onChange,
  options,
  type = "text",
  readOnly = false,
  error = "",
  success = ""
}) {
  return (
    <div className="inline-field">
      <label className="label">{label}</label>
      {options ? (
        <select value={value || ""} onChange={onChange} disabled={readOnly}>
          <option value="">Select...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value || ""}
          onChange={onChange}
          readOnly={readOnly}
        />
      )}
      {error && <span className="error">{error}</span>}
      {success && <span className="success">{success}</span>}
    </div>
  );
}