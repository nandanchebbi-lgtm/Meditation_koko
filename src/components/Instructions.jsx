import React from "react";

export default function Instructions({ phase }) {
  const getInstruction = () => {
    switch (phase) {
      // Deep
      case "inhale-deep":
        return "Deep Inhale";
      case "hold-deep":
        return "Hold Deep";
      case "exhale-deep":
        return "Exhale Deep";

      // Box
      case "inhale-box":
        return "Box Inhale";
      case "hold-box":
        return "Box Hold";
      case "exhale-box":
        return "Box Exhale";

      // 4-7-8
      case "inhale-478":
        return "4-7-8 Inhale";
      case "hold-478":
        return "4-7-8 Hold";
      case "exhale-478":
        return "4-7-8 Exhale";

      // Nadi Shodhana
      case "inhale-left":
        return "Breathe In Left";
      case "hold-left":
        return "Hold Left";
      case "exhale-right":
        return "Breathe Out Right";
      case "inhale-right":
        return "Breathe In Right";
      case "hold-right":
        return "Hold Right";
      case "exhale-left":
        return "Breathe Out Left";

      case "idle":
        return "Say 'Start' to begin";

      default:
        return "";
    }
  };

  return (
    <div
      style={{
        marginTop: 20,
        fontSize: 24,
        color: "#000",
        textAlign: "center",
      }}
    >
      {getInstruction()}
    </div>
  );
}