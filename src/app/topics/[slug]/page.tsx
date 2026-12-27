
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import QuestionPractice from "@/components/practice/QuestionPractice";
import { useParams } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Target,
  Loader2,
} from "lucide-react";

interface Question {
  _id: string;
  question: string;
  options: { text: string }[];
  difficulty: "easy" | "medium" | "hard";
}

interface Topic {
  title: string;
  slug: string;
  description: string;
}

function TopicContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [topic, setTopic] = useState<Topic | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTopicData() {
      try {
        setLoading(true);
        setError("");

        // Fetch all categories to find this topic's category
        const categoriesResponse = await fetch("/api/categories");
        const categoriesResult = await categoriesResponse.json();

        if (!categoriesResponse.ok || !categoriesResult.success) {
          throw new Error("Unable to load categories.");
        }

        // Find the topic by checking each category
        let foundTopic: Topic | null = null;

        for (const category of categoriesResult.data) {
          const response = await fetch(
            `/api/topics?category=${encodeURIComponent(category.slug)}`
          );

          const result = await response.json();

          if (response.ok && result.success) {
            const match = result.data.find(
              (item: Topic) => item.slug === slug
            );

            if (match) {
              foundTopic = match;
              break;
            }
          }
        }

        if (!foundTopic) {
          throw new Error("Topic not found.");
        }

        setTopic(foundTopic);

        // Fetch questions belonging to this topic
        const questionsResponse = await fetch(
          `/api/questions?topic=${encodeURIComponent(slug)}`
        );

        const questionsResult = await questionsResponse.json();

        if (!questionsResponse.ok || !questionsResult.success) {
          throw new Error("Unable to load questions.");
        }

        setQuestions(questionsResult.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchTopicData();
    }
  }, [slug]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF] text-[#28634A]">
        <Loader2 className="animate-spin" size={32} />
        <span className="ml-3 font-semibold">Loading topic...</span>
      </main>
    );
  }

  if (error || !topic) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6EF] px-5 text-center">
        <BookOpen size={40} className="text-[#56815C]" />
        <h1 className="mt-5 text-2xl font-bold text-[#193B32]">
          {error || "Topic not found"}
        </h1>
        <Link href="/" className="mt-6 font-semibold text-[#28634A]">
          Back to home
        </Link>
      </main>
    );
  }

  const easyCount = questions.filter(
    (question) => question.difficulty === "easy"
  ).length;

  const mediumCount = questions.filter(
    (question) => question.difficulty === "medium"
  ).length;

  const hardCount = questions.filter(
    (question) => question.difficulty === "hard"
  ).length;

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
          <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
            TOPIC PRACTICE
          </p>

          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
            {topic.title}
          </h1>

          <p className="mt-5 text-base leading-8 text-[#68766D]">
            {topic.description}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <BookOpen className="text-[#28634A]" size={23} />
            <p className="mt-4 text-2xl font-extrabold">
              {questions.length}
            </p>
            <p className="mt-1 text-sm text-[#78847C]">Total questions</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <Target className="text-[#56815C]" size={23} />
            <p className="mt-4 text-2xl font-extrabold">{easyCount}</p>
            <p className="mt-1 text-sm text-[#78847C]">Easy questions</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <Target className="text-amber-600" size={23} />
            <p className="mt-4 text-2xl font-extrabold">{mediumCount}</p>
            <p className="mt-1 text-sm text-[#78847C]">Medium questions</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8DF] bg-white p-6">
            <Target className="text-red-600" size={23} />
            <p className="mt-4 text-2xl font-extrabold">{hardCount}</p>
            <p className="mt-1 text-sm text-[#78847C]">Hard questions</p>
          </div>
        </div>

    <div className="mt-16">
  <div>
    <p className="text-xs font-bold tracking-[2px] text-[#56815C]">
      TEST YOUR KNOWLEDGE
    </p>

    <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
      Practice questions
    </h2>

    <p className="mt-2 text-sm text-[#78847C]">
      Select your answer, submit it, and learn from the explanation.
    </p>
  </div>

  <QuestionPractice questions={questions} />
</div>
      </section>
    </main>
  );
}
export default function TopicPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF] text-[#28634A]">
          Loading topic...
        </main>
      }
    >
      <TopicContent />
    </Suspense>
  );
}