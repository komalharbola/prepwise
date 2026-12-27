
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Target,
  BookOpen,
  Code2,
  Clock3,
  Trophy,
} from "lucide-react";

interface MockTest {
  _id: string;
  title: string;
  slug: string;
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

export default function MockTestsSection() {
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

    fetchTests();
  }, []);

  return (
    <section id="tests" className="scroll-mt-24 bg-[#EAF0E6]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-12">
        <div>
          <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
            PUT YOUR KNOWLEDGE TO THE TEST
          </p>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Practice like it&apos;s the real thing.
          </h2>

          <p className="mt-5 max-w-lg text-base leading-8 text-[#68766D]">
            Take timed mock tests, challenge yourself and learn how to
            perform under pressure.
          </p>

          <Link
            href="/tests"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#214D3B] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#193B32]"
          >
            View mock tests <ArrowRight size={18} />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#DCE5D8] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between border-b border-[#EDF0E9] pb-5">
            <div>
              <p className="text-lg font-bold">Available mock tests</p>
              <p className="mt-1 text-xs text-[#89948D]">
                Choose your next challenge
              </p>
            </div>

            <div className="rounded-xl bg-[#E8EFE4] p-3 text-[#426B4B]">
              <Trophy size={22} />
            </div>
          </div>

          {loading && (
            <p className="py-8 text-center text-sm text-[#78847C]">
              Loading mock tests...
            </p>
          )}

          {!loading && error && (
            <p className="py-8 text-center text-sm text-red-600">
              {error}
            </p>
          )}

          {!loading && !error && tests.length === 0 && (
            <p className="py-8 text-center text-sm text-[#78847C]">
              No mock tests available yet.
            </p>
          )}

          {!loading && !error && tests.map((test) => {
            const Icon =
              iconMap[test.slug] || BookOpen;

            return (
              <div
                key={test._id}
                className="flex items-center justify-between gap-3 border-b border-[#EDF0E9] py-5 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F3EC] text-[#426B4B]">
                    <Icon size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-bold">
                      {test.title}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-[#89948D]">
                      <Clock3 size={13} />
                      {test.durationMinutes} minutes
                    </p>
                  </div>
                </div>

                <Link
                  href={`/tests/${test.slug}`}
                  aria-label={`Explore ${test.title}`}
                  className="rounded-lg p-2 text-[#56815C] transition hover:bg-[#E8EFE4]"
                >
                  <ArrowRight size={19} />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
