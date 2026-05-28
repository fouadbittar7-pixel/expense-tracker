import { Category, CATEGORY_BG } from "../types/expense";

interface Props {
  category: Category;
  size?: "sm" | "md";
}

export default function CategoryBadge({ category, size = "md" }: Props) {
  const cls = CATEGORY_BG[category];
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${cls} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs"
      }`}
    >
      {category}
    </span>
  );
}
