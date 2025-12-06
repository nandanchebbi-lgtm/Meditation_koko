import React from "react";

export default function Instructions({ phase }) {
  const getInstruction = () => {
    if (phase === "inhale") return "Breathe In";
    if (phase === "hold") return "Hold";
    if (phase === "exhale") return "Breathe Out";
    if (phase === "idle") return "Say 'Start' to begin";
    return "";
  };

  return (
    <div style={{ marginTop: 20, fontSize: 24, color: "#000", textAlign: "center" }}>
      {getInstruction()}
    </div>
  );
}