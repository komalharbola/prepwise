
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Target,
  BookOpen,
  Code2,
  ChevronRight,
} from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

const iconMap: Record<string, React.ElementType> = {
  brain: Brain,
  target: Target,
  "book-open": BookOpen,
  code: Code2,
};

const colorMap = [
  { color: "bg-[#E8EFE4]", iconColor: "text-[#28634A]" },
  { color: "bg-[#F3EBDD]", iconColor: "text-[#9B7138]" },
  { color: "bg-[#E9EAF5]", iconColor: "text-[#6265A5]" },
  { color: "bg-[#F4E8E8]", iconColor: "text-[#A65C5C]" },
];

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/categories");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Unable to load categories.");
        }

        setCategories(result.data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
            EXPLORE & LEARN
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Learn at your own pace.
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#78847C] sm:text-base">
            Choose a subject and build your knowledge one topic at a time.
          </p>
        </div>

        <Link
          href="#categories"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#426B4B]"
        >
          Explore all <ArrowRight size={17} />
        </Link>
      </div>

      {loading && (
        <p className="mt-11 text-center text-sm text-[#78847C]">
          Loading categories...
        </p>
      )}

      {!loading && error && (
        <p className="mt-11 text-center text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && categories.length === 0 && (
        <p className="mt-11 text-center text-sm text-[#78847C]">
          No categories available yet.
        </p>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon =
              iconMap[category.icon?.toLowerCase()] || BookOpen;

            const colors = colorMap[index % colorMap.length];

            return (
              <Link
                href={`/categories/${category.slug}`}
                key={category._id}
                className="group rounded-2xl border border-[#E5E8DF] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#B7CBB5] hover:shadow-xl hover:shadow-[#214D3B]/5"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors.color} ${colors.iconColor}`}
                >
                  <Icon size={24} />
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {category.name}
                </h3>

                <p className="mt-3 min-h-[52px] text-sm leading-6 text-[#7A877F]">
                  {category.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-[#EEF0EA] pt-4 text-sm font-bold text-[#426B4B]">
                  Explore topics
                  <ChevronRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
