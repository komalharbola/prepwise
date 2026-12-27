
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Loader2,
  RotateCcw,
} from "lucide-react";

interface Question {
  _id: string;
  question: string;
  options: { text: string }[];
  difficulty: "easy" | "medium" | "hard";
}

interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: number;
  explanation: string;
}

interface QuestionPracticeProps {
  questions: Question[];
}

export default function QuestionPractice({
  questions,
}: QuestionPracticeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (questions.length === 0) {
    return null;
  }

  const currentQuestion = questions[currentIndex];

  async function handleSubmit() {
    if (selectedAnswer === null || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch(
        `/api/questions/${currentQuestion._id}/answer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            selectedAnswer,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to check your answer.");
      }

    setResult({
  isCorrect: data.data.isCorrect,
  correctAnswer: data.data.correctAnswer,
  explanation: data.data.explanation,
});

if (data.data.isCorrect) {
  setScore((previous) => previous + 1);
}
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    setCurrentIndex((previous) => previous + 1);
    setSelectedAnswer(null);
    setResult(null);
    setError("");
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setResult(null);
    setScore(0);
    setError("");
  }

  const isFinished = currentIndex === questions.length - 1 && result !== null;

  return (
    <div className="mt-8 rounded-2xl border border-[#E5E8DF] bg-white p-6 sm:p-8">
      {currentIndex >= questions.length ? (
        <div className="py-10 text-center">
          <CheckCircle2 size={48} className="mx-auto text-[#28634A]" />

          <h2 className="mt-5 text-2xl font-extrabold">
            Practice completed!
          </h2>

          <p className="mt-3 text-[#68766D]">
            You answered {score} out of {questions.length} questions correctly.
          </p>

          <button
            onClick={handleRestart}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#28634A] px-6 py-3 font-bold text-white hover:bg-[#193B32]"
          >
            <RotateCcw size={17} />
            Practice again
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold text-[#56815C]">
              Question {currentIndex + 1} of {questions.length}
            </span>

            <span className="text-sm font-bold text-[#28634A]">
              Score: {score}
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8EFE4]">
            <div
              className="h-full rounded-full bg-[#28634A] transition-all"
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <h3 className="mt-8 text-xl font-bold leading-8">
            {currentQuestion.question}
          </h3>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = result?.correctAnswer === index;

              let optionStyle =
                "border-[#E5E8DF] bg-[#FAFAF6] hover:border-[#9DB99A]";

              if (result && isCorrect) {
                optionStyle = "border-green-500 bg-green-50";
              } else if (result && isSelected && !result.isCorrect) {
                optionStyle = "border-red-400 bg-red-50";
              } else if (isSelected) {
                optionStyle = "border-[#28634A] bg-[#E8EFE4]";
              }

              return (
                <button
                  key={index}
                  type="button"
                  disabled={result !== null || submitting}
                  onClick={() => setSelectedAnswer(index)}
                  className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${optionStyle} disabled:cursor-default`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#28634A]">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="flex-1 text-sm font-medium text-[#52645A]">
                    {option.text}
                  </span>

                  {result && isCorrect && (
                    <CheckCircle2 className="text-green-600" size={20} />
                  )}

                  {result && isSelected && !result.isCorrect && (
                    <XCircle className="text-red-500" size={20} />
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {result && (
            <div
              className={`mt-6 rounded-xl p-5 ${
                result.isCorrect
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {result.isCorrect ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <XCircle size={20} />
                )}

                {result.isCorrect ? "Correct answer!" : "Incorrect answer"}
              </div>

              <p className="mt-3 text-sm leading-7">
                <strong>Explanation:</strong> {result.explanation}
              </p>
            </div>
          )}

          <div className="mt-8 flex justify-end">
            {!result ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={selectedAnswer === null || submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#28634A] px-6 py-3 font-bold text-white transition hover:bg-[#193B32] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Checking...
                  </>
                ) : (
                  "Submit answer"
                )}
              </button>
            ) : isFinished ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(questions.length)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#28634A] px-6 py-3 font-bold text-white hover:bg-[#193B32]"
              >
                View results
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-[#28634A] px-6 py-3 font-bold text-white hover:bg-[#193B32]"
              >
                Next question
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
