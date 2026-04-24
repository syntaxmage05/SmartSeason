// src/utils/constants.js
export const FIELD_STAGES = [
  { value: "planted", label: "Planted", color: "amber" },
  { value: "growing", label: "Growing", color: "green" },
  { value: "ready", label: "Ready for Harvest", color: "blue" },
  { value: "harvested", label: "Harvested", color: "indigo" },
];

export const FIELD_STATUSES = {
  active: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  at_risk: {
    label: "At Risk",
    className: "bg-red-50 text-red-700 ring-red-600/20",
  },
  completed: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 ring-blue-600/20",
  },
};

export const CROP_ICONS = {
  Corn: "🌽",
  Wheat: "🌾",
  Soybeans: "🫘",
  Rice: "🍚",
  Barley: "🌿",
  default: "🌱",
};
