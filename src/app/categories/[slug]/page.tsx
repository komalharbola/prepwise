
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Target,
  Code2,
} from "lucide-react";

import Category from "@/models/Category";
import Topic from "@/models/Topic";

import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

interface CategoryData {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

interface TopicData {
  _id: string;
  title: string;
  slug: string;
  description: string;
}

const iconMap: Record<string, React.ElementType> = {
  brain: Brain,
  target: Target,
  "book-open": BookOpen,
  code: Code2,
};

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Fetch category and topics in parallel
  const [categories, topics] = await Promise.all([
    getOrSetCache<CategoryData[]>(
      "categories",
      async () => {
        await connectDB();

        return Category.find({ isActive: true })
          .sort({ order: 1 })
          .lean();
      },
      3600
    ),

    getOrSetCache<TopicData[] | null>(
      `topics:${slug}`,
      async () => {
        await connectDB();

        const category = await Category.findOne({
          slug,
          isActive: true,
        }).lean();

        if (!category) {
          return null;
        }

        return Topic.find({
          category: category._id,
          isActive: true,
        })
          .sort({ order: 1 })
          .lean();
      },
      1800
    ),
  ]);

  const category = categories.find(
    (item) => item.slug === slug
  );

  if (!category) {
    notFound();
  }

  const availableTopics = topics || [];

  const Icon =
    iconMap[category.icon?.toLowerCase()] || BookOpen;

  return (
    <main className="min-h-screen bg-[#F7F6EF] text-[#193B32]">
      <header className="border-b border-[#E5E8DF] bg-white/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link href="/" className="text-xl font-extrabold">
            PrepWise
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#426B4B]"
          >
            <ArrowLeft size={17} />
            Back to home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EFE4] text-[#28634A]">
            <Icon size={28} />
          </div>

          <p className="mt-7 text-xs font-bold tracking-[2px] text-[#56815C]">
            EXPLORE CATEGORY
          </p>

          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {category.name}
          </h1>

          <p className="mt-5 text-base leading-8 text-[#68766D]">
            {category.description}
          </p>
        </div>

        <div className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
                LEARN STEP BY STEP
              </p>

              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Available topics
              </h2>
            </div>

            <span className="rounded-full bg-[#E8EFE4] px-4 py-2 text-sm font-bold text-[#426B4B]">
              {availableTopics.length} topics
            </span>
          </div>

          {availableTopics.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E5E8DF] bg-white p-10 text-center">
              <BookOpen
                size={35}
                className="mx-auto text-[#56815C]"
              />

              <h3 className="mt-4 text-lg font-bold">
                No topics available yet
              </h3>

              <p className="mt-2 text-sm text-[#78847C]">
                Topics for this category will be added soon.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {availableTopics.map((topic, index) => (
                <Link
                  href={`/topics/${topic.slug}`}
                  key={topic._id}
                  className="group rounded-2xl border border-[#E5E8DF] bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#9DB99A] hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EFE4] text-sm font-bold text-[#28634A]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <ArrowRight
                      size={19}
                      className="text-[#8A9B8C] transition-transform group-hover:translate-x-1 group-hover:text-[#28634A]"
                    />
                  </div>

                  <h3 className="mt-6 text-lg font-bold">
                    {topic.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#78847C]">
                    {topic.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-[#426B4B]">
                    Start learning
                    <ArrowRight size={15} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F6EF] p-10 text-center text-[#426B4B]">
          Loading category...
        </main>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}