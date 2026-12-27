
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Clock,
  BookOpen,
  Target,
  Loader2,
  CheckCircle2,
} from "lucide-react";

interface Test {
  _id: string;
  title: string;
  slug: string;
  description: string;
  durationMinutes: number;
  passingPercentage: number;
  questions: {
    _id: string;
    question: string;
    options: { text: string }[];
    difficulty: string;
  }[];
}

function TestInstructionsContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;

  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

useEffect(() => {
  async function fetchTest() {
    try {
      setLoading(true);

      const response = await fetch(`/api/tests/${slug}`, {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load test.");
      }

      console.log("Test details:", result.data);

      setTest(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (slug) fetchTest();
}, [slug]);

 async function handleStartTest() {
  try {
    setStarting(true);
    setError("");

    const response = await fetch(`/api/tests/${slug}/start`, {
      method: "POST",
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to start test.");
    }

    router.push(
      `/tests/${slug}/attempt?sessionId=${result.data.sessionId}`
    );
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Unable to start test."
    );
    setStarting(false);
  }
}

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF]">
        <Loader2 className="animate-spin text-[#28634A]" size={32} />
        <span className="ml-3 font-semibold text-[#28634A]">
          Loading test...
        </span>
      </main>
    );
  }

  if (error && !test) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6EF] px-5 text-center">
        <h1 className="text-2xl font-bold text-[#193B32]">
          Unable to load test
        </h1>
        <p className="mt-3 text-[#78847C]">{error}</p>
        <Link href="/" className="mt-6 font-semibold text-[#28634A]">
          Back to home
        </Link>
      </main>
    );
  }

  if (!test) return null;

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

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
          MOCK TEST
        </p>

        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
          {test.title}
        </h1>

        <p className="mt-5 leading-8 text-[#68766D]">
          {test.description}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <BookOpen className="text-[#28634A]" size={25} />
            <p className="mt-4 text-2xl font-extrabold">
              {test.questions?.length ?? 0}
            </p>
            <p className="mt-1 text-sm text-[#78847C]">Questions</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <Clock className="text-[#56815C]" size={25} />
            <p className="mt-4 text-2xl font-extrabold">
              {test.durationMinutes} min
            </p>
            <p className="mt-1 text-sm text-[#78847C]">Duration</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <Target className="text-amber-600" size={25} />
            <p className="mt-4 text-2xl font-extrabold">
              {test.passingPercentage}%
            </p>
            <p className="mt-1 text-sm text-[#78847C]">Passing score</p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-[#E5E8DF] bg-white p-7 sm:p-9">
          <h2 className="text-xl font-extrabold">Test instructions</h2>

          <div className="mt-6 space-y-4">
            {[
              "The timer starts as soon as you begin the test.",
              "Each question has only one correct answer.",
              "You can move between questions before submitting.",
              "Unanswered questions will not receive marks.",
              "Your score will be calculated after submission.",
              "Once submitted, you cannot attempt the same session again.",
            ].map((instruction, index) => (
              <div key={index} className="flex gap-3">
                <CheckCircle2
                  size={19}
                  className="mt-0.5 shrink-0 text-[#56815C]"
                />
                <p className="text-sm leading-6 text-[#68766D]">
                  {instruction}
                </p>
              </div>
            ))}
          </div>

          {error && (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleStartTest}
            disabled={starting}
            className="mt-9 flex w-full items-center justify-center gap-2 rounded-xl bg-[#28634A] px-6 py-4 font-bold text-white transition hover:bg-[#193B32] disabled:opacity-60"
          >
            {starting ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Starting test...
              </>
            ) : (
              <>
                Start test
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}
export default function TestInstructionsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF] text-[#28634A]">
          Loading test instructions...
        </main>
      }
    >
      <TestInstructionsContent />
    </Suspense>
  );
}