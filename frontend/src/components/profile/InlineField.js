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
  const inputClass = `inline-input ${error ? "has-error" : ""} ${success ? "has-success" : ""}`;

  return (
    <div className="inline-field">
      <label className="label">{label}</label>
      {options ? (
        <select
          value={value || ""}
          onChange={onChange}
          disabled={readOnly}
          className={inputClass}
        >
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
          className={inputClass}
        />
      )}
      {error && <span className="error-text">{error}</span>}
      {success && !error && <span className="success-text">{success}</span>}
    </div>
  );
}
