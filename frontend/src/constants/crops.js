/**
 * Crop definitions — matches what the backend /crops endpoint returns.
 * Used as a fallback when the API is unreachable.
 */

export const CROPS_FALLBACK = [
  {
    id: "maize",
    label: "Maize",
    icon: "Sprout",
    color: "#E8A020",
  },
  {
    id: "rice, paddy",
    label: "Rice",
    icon: "Leaf",
    color: "#6B9E4E",
  },
  {
    id: "cassava",
    label: "Cassava",
    icon: "TreePine",
    color: "#8B6914",
  },
];
