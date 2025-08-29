import React from "react";

const labels = ["weak", "fair", "strong", "excellent"];

export default function StrengthMeter({ level }) {
  return (
    <div className="meter">
      {[1, 2, 3, 4].map((n) => (
        <div
          key={n}
          className={`segment ${n <= level ? "on " + labels[level - 1] : ""}`}
        ></div>
      ))}
    </div>
  );
}
