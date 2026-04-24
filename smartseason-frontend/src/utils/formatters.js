import { format, formatDistanceToNow, differenceInDays } from "date-fns";

export const formatDate = (date) => {
  return format(new Date(date), "MMM d, yyyy");
};

export const formatDateTime = (date) => {
  return format(new Date(date), "MMM d, yyyy h:mm a");
};

export const timeAgo = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const daysBetween = (startDate, endDate = new Date()) => {
  return differenceInDays(endDate, new Date(startDate));
};

export const getCropIcon = (cropType) => {
  const icons = {
    Corn: "🌽",
    Wheat: "🌾",
    Soybeans: "🫘",
    Rice: "🍚",
    Barley: "🌿",
  };
  return icons[cropType] || "🌱";
};

export const getStageColor = (stage) => {
  const colors = {
    planted: "bg-amber-100 text-amber-800",
    growing: "bg-green-100 text-green-800",
    ready: "bg-blue-100 text-blue-800",
    harvested: "bg-indigo-100 text-indigo-800",
  };
  return colors[stage] || "bg-gray-100 text-gray-800";
};
