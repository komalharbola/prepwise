
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Clock3,
  Code2,
  Target,
  Trophy,
} from "lucide-react";

interface MockTest {
  _id: string;
  title: string;
  slug: string;
  description: string;
  durationMinutes: number;
}

interface ApiResponse {
  success: boolean;
  data: MockTest[];
}

const iconMap: Record<string, React.ElementType> = {
  "quantitative-aptitude-practice": Brain,
  "logical-reasoning-practice": Target,
  "verbal-ability-practice": BookOpen,
  "programming-fundamentals-practice": Code2,
};

export default function TestsPage() {
  const [tests, setTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTests() {
      try {
        const response = await fetch("/api/tests");
        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Unable to load mock tests.");
        }

        setTests(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTests();
  }, []);

  return (
    <main className="min-h-screen bg-[#F7F6EF] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#56815C] hover:text-[#193B32]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mt-10 max-w-2xl">
          <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
            TEST YOUR KNOWLEDGE
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#193B32] sm:text-5xl">
            Mock Tests
          </h1>

          <p className="mt-4 leading-7 text-[#68766D]">
            Choose a subject, attempt timed tests and track your
            preparation progress.
          </p>
        </div>

        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#DCE5D8] bg-white p-5">
          <div className="rounded-xl bg-[#E8EFE4] p-3 text-[#426B4B]">
            <Trophy size={23} />
          </div>
          <div>
            <p className="font-bold text-[#193B32]">
              Available Mock Tests
            </p>
            <p className="text-sm text-[#89948D]">
              {tests.length} tests available
            </p>
          </div>
        </div>

        {loading && (
          <p className="py-16 text-center text-[#68766D]">
            Loading mock tests...
          </p>
        )}

        {!loading && error && (
          <p className="py-16 text-center text-red-600">{error}</p>
        )}

        {!loading && !error && tests.length === 0 && (
          <p className="py-16 text-center text-[#68766D]">
            No mock tests available yet.
          </p>
        )}

        {!loading && !error && tests.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => {
              const Icon = iconMap[test.slug] || BookOpen;

              return (
                <article
                  key={test._id}
                  className="rounded-2xl border border-[#DCE5D8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFE4] text-[#426B4B]">
                    <Icon size={23} />
                  </div>

                  <h2 className="mt-5 text-lg font-bold text-[#193B32]">
                    {test.title}
                  </h2>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-[#78847C]">
                    {test.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-sm text-[#89948D]">
                    <Clock3 size={16} />
                    {test.durationMinutes} minutes
                  </div>

                  <Link
                    href={`/tests/${test.slug}`}
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#214D3B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#193B32]"
                  >
                    Explore Test
                    <ArrowRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
