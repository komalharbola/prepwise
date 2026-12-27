
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Trophy,
  CheckCircle2,
  XCircle,
  Circle,
  Clock,
  ArrowLeft,
  Loader2,
  Target,
  RotateCcw,
} from "lucide-react";

interface Attempt {
  _id: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unanswered: number;
  score: number;
  percentage: number;
  isPassed: boolean;
  timeTakenSeconds: number;

  test: {
    title: string;
    slug: string;
  };

  answers: {
    question: {
      _id: string;
      question: string;
      options: {
        text: string;
      }[];
      correctAnswer: number;
      explanation: string;
      difficulty: string;
    };
    selectedAnswer: number | null;
  }[];
}

function TestResultsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchResults() {
      try {
        const response = await fetch(`/api/tests/attempts/${id}`, {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load results");
        }

        setAttempt(result.data.attempt);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchResults();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#28634A]" />
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error || "Results not found"}</p>
        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-lg bg-[#28634A] px-5 py-3 text-white"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const minutes = Math.floor(attempt.timeTakenSeconds / 60);
  const seconds = attempt.timeTakenSeconds % 60;

  return (
    <main className="min-h-screen bg-[#F7F6EF] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#28634A]"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8EFE4]">
            <Trophy size={32} className="text-[#28634A]" />
          </div>

          <h1 className="text-3xl font-bold text-[#193B32]">
            Test Results
          </h1>

          <p className="mt-2 text-gray-500">{attempt.test.title}</p>

          <div className="my-8">
            <p className="text-6xl font-bold text-[#28634A]">
              {attempt.percentage.toFixed(1)}%
            </p>
            <p className="mt-2 font-medium text-gray-500">
              {attempt.isPassed ? "Congratulations! You Passed!" : "Keep Practicing!"}
            </p>
          </div>

          <span
            className={`rounded-full px-5 py-2 text-sm font-semibold ${
              attempt.isPassed
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {attempt.isPassed ? "PASSED" : "NOT PASSED"}
          </span>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 text-center">
            <Target className="mx-auto mb-2 text-[#28634A]" />
            <p className="text-2xl font-bold text-[#193B32]">
              {attempt.totalQuestions}
            </p>
            <p className="text-sm text-gray-500">Total</p>
          </div>

          <div className="rounded-2xl bg-white p-5 text-center">
            <CheckCircle2 className="mx-auto mb-2 text-green-600" />
            <p className="text-2xl font-bold text-green-700">
              {attempt.correctAnswers}
            </p>
            <p className="text-sm text-gray-500">Correct</p>
          </div>

          <div className="rounded-2xl bg-white p-5 text-center">
            <XCircle className="mx-auto mb-2 text-red-500" />
            <p className="text-2xl font-bold text-red-600">
              {attempt.incorrectAnswers}
            </p>
            <p className="text-sm text-gray-500">Incorrect</p>
          </div>

          <div className="rounded-2xl bg-white p-5 text-center">
            <Circle className="mx-auto mb-2 text-gray-400" />
            <p className="text-2xl font-bold text-gray-600">
              {attempt.unanswered}
            </p>
            <p className="text-sm text-gray-500">Unanswered</p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-[#193B32]">
            Performance Summary
          </h2>

          <div className="mb-4 flex justify-between text-sm">
            <span className="text-gray-500">Your score</span>
            <span className="font-semibold text-[#193B32]">
              {attempt.score} / {attempt.totalQuestions}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#28634A]"
              style={{ width: `${Math.min(100, Math.max(0, attempt.percentage))}%` }}
            />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock size={17} />
              Time taken
            </div>
            <p className="font-semibold text-[#193B32]">
              {minutes}m {seconds}s
            </p>
          </div>
        </div>
<div className="mb-8 rounded-2xl bg-white p-6">
  <h2 className="mb-6 text-xl font-bold text-[#193B32]">
    Detailed Answer Review
  </h2>

  <div className="space-y-6">
    {attempt.answers.map((answer, index) => {
      const question = answer.question;

      if (!question) return null;

      const isCorrect =
        answer.selectedAnswer === question.correctAnswer;

      const isUnanswered = answer.selectedAnswer === null;

      return (
        <div
          key={question._id}
          className="rounded-xl border border-[#E1E8DE] p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-semibold text-[#193B32]">
              Question {index + 1}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isUnanswered
                  ? "bg-gray-100 text-gray-600"
                  : isCorrect
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
              }`}
            >
              {isUnanswered
                ? "Unanswered"
                : isCorrect
                  ? "Correct"
                  : "Incorrect"}
            </span>
          </div>

          <p className="mb-4 font-medium text-[#193B32]">
            {question.question}
          </p>

          <div className="space-y-2">
            {question.options.map((option, optionIndex) => {
              const isRightAnswer =
                optionIndex === question.correctAnswer;

              const isSelected =
                optionIndex === answer.selectedAnswer;

              return (
                <div
                  key={optionIndex}
                  className={`rounded-lg border p-3 text-sm ${
                    isRightAnswer
                      ? "border-green-300 bg-green-50 text-green-800"
                      : isSelected
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-gray-200 bg-white text-gray-600"
                  }`}
                >
                  <span className="mr-2 font-semibold">
                    {String.fromCharCode(65 + optionIndex)}.
                  </span>

                  {option.text}

                  {isRightAnswer && (
                    <span className="ml-2 font-semibold">
                      (Correct Answer)
                    </span>
                  )}

                  {isSelected && !isRightAnswer && (
                    <span className="ml-2 font-semibold">
                      (Your Answer)
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-lg bg-[#F7F6EF] p-4">
            <p className="mb-1 text-sm font-semibold text-[#28634A]">
              Explanation
            </p>

            <p className="text-sm leading-relaxed text-gray-600">
              {question.explanation}
            </p>
          </div>
        </div>
      );
    })}
  </div>
</div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/tests/${attempt.test.slug}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#28634A] px-5 py-4 font-semibold text-white hover:bg-[#193B32]"
          >
            <RotateCcw size={18} />
            Try Again
          </Link>

          <Link
            href="/"
            className="flex flex-1 items-center justify-center rounded-xl border border-[#E1E8DE] bg-white px-5 py-4 font-semibold text-[#193B32]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function TestResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#28634A]" />
        </div>
      }
    >
      <TestResultsContent />
    </Suspense>
  );
}
