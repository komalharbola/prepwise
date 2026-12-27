
"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Clock } from "lucide-react";
interface Question {
  _id: string;
  question: string;
  options: {
    text: string;
  }[];
  difficulty: string;
}

interface Test {
  title: string;
  durationMinutes: number;
  questions: Question[];
}
interface TestSession {
  expiresAt: string;
  status: "active" | "submitted" | "expired";
}
function TestAttemptContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params.slug;
  const sessionId = searchParams.get("sessionId");

  const [loading, setLoading] = useState(true);
const [test, setTest] = useState<Test | null>(null);
const [error, setError] = useState("");
const [currentIndex, setCurrentIndex] = useState(0);
const autoSubmitStartedRef = useRef(false);
const [answers, setAnswers] = useState<
  Record<string, number | null>
>({});
const [expiresAt, setExpiresAt] = useState<number | null>(null);
const [remainingSeconds, setRemainingSeconds] = useState(0);
const [showSubmitModal, setShowSubmitModal] = useState(false);
const [isSubmitting, setIsSubmitting] = useState(false);
const currentQuestion = test?.questions[currentIndex];

const totalQuestions = test?.questions.length ?? 0;

const selectedAnswer = currentQuestion
  ? answers[currentQuestion._id] ?? null
  : null;
const answeredCount = Object.values(answers).filter(
  (answer) => answer !== null
).length;

const minutes = Math.floor(remainingSeconds / 60);
const seconds = remainingSeconds % 60;

const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
  seconds
).padStart(2, "0")}`;
useEffect(() => {
  async function initializeTest() {
    try {
      if (!sessionId) {
        throw new Error("Test session ID is missing.");
      }

      // Fetch test details
      const testResponse = await fetch(`/api/tests/${slug}`, {
        credentials: "include",
        cache: "no-store",
      });

      const testResult = await testResponse.json();

      if (!testResponse.ok) {
        throw new Error(testResult.message || "Failed to load test.");
      }

      console.log("Test details:", testResult.data);

      setTest(testResult.data);

      // Fetch session details
      const sessionResponse = await fetch(
        `/api/tests/sessions/${sessionId}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const sessionResult = await sessionResponse.json();

      if (!sessionResponse.ok) {
        throw new Error(
          sessionResult.message || "Failed to load test session."
        );
      }

      if (sessionResult.data.status !== "active") {
        throw new Error("This test session is no longer active.");
      }

      setExpiresAt(
        new Date(sessionResult.data.expiresAt).getTime()
      );

      const savedAnswers: Record<string, number | null> = {};

      (sessionResult.data.answers ?? []).forEach(
        (answer: {
          questionId: string;
          selectedAnswer: number | null;
        }) => {
          savedAnswers[answer.questionId] = answer.selectedAnswer;
        }
      );

      setAnswers(savedAnswers);
    } catch (err) {
      console.error("Test initialization error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while preparing your test."
      );
    } finally {
      setLoading(false);
    }
  }

  initializeTest();
}, [slug, sessionId]);
const handleAnswerSelect = async (optionIndex: number) => {
  if (!currentQuestion || !sessionId) return;

  // Update the answer on the screen
  setAnswers((prev) => ({
    ...prev,
    [currentQuestion._id]: optionIndex,
  }));

  try {
    const response = await fetch(
      `/api/tests/sessions/${sessionId}/answers`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          questionId: currentQuestion._id,
          selectedAnswer: optionIndex,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Answer saving failed:", result.message);
    }
  } catch (error) {
    console.error("Error saving answer:", error);
  }
};

const handleSubmitTest = async () => {
  try {
    const response = await fetch(`/api/tests/${slug}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        sessionId,
        answers: Object.entries(answers).map(
          ([questionId, selectedAnswer]) => ({
            questionId,
            selectedAnswer,
          })
        ),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message || "Failed to submit test");
      return;
    }

    router.push(`/test-results/${result.data.attemptId}`);
  } catch (error) {
    console.error("Submit test error:", error);
    alert("Something went wrong while submitting your test.");
  } finally {
    setIsSubmitting(false);
  }
};
useEffect(() => {
  if (
    loading ||
    expiresAt === null ||
    remainingSeconds !== 0 ||
    Date.now() < expiresAt ||
    isSubmitting ||
    autoSubmitStartedRef.current
  ) {
    return;
  }

  autoSubmitStartedRef.current = true;
  setIsSubmitting(true);
  void handleSubmitTest();
}, [loading, expiresAt, remainingSeconds, isSubmitting]);
useEffect(() => {
  if (!expiresAt) return;

  function updateTimer() {
    if (expiresAt === null) return;

    const remaining = Math.max(
      0,
      Math.ceil((expiresAt - Date.now()) / 1000)
    );

    setRemainingSeconds(remaining);
  }

  updateTimer();

  const timer = setInterval(updateTimer, 1000);

  return () => clearInterval(timer);
}, [expiresAt]);

useEffect(() => {
  if (!expiresAt) return;

  function updateTimer() {
  if (expiresAt === null) return;

const remaining = Math.max(
  0,
  Math.ceil((expiresAt - Date.now()) / 1000)
);

    setRemainingSeconds(remaining);
  }

  updateTimer();

  const timer = setInterval(updateTimer, 1000);

  return () => clearInterval(timer);
}, [expiresAt]);
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF]">
        <Loader2 className="animate-spin text-[#28634A]" size={30} />
        <span className="ml-3 font-semibold text-[#28634A]">
          Preparing your test...
        </span>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F6EF] px-5 py-12 text-[#193B32]">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between border-b border-[#E1E8DE] pb-6">
          <Link href="/" className="text-xl font-extrabold">
            PrepWise
          </Link>

          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3">
            <Clock size={18} className="text-[#28634A]" />
          <span
  className={`font-bold ${
    remainingSeconds <= 60 ? "text-red-600" : "text-[#193B32]"
  }`}
>
  {formattedTime}
</span>
          </div>
        </header>

        <section className="mt-12 rounded-2xl border border-[#E1E8DE] bg-white p-8">
  {error ? (
  <p className="text-red-600">{error}</p>
) : test ? (
  <>
    <p className="text-xs font-bold tracking-widest text-[#56815C]">
      MOCK TEST
    </p>

    <h1 className="mt-3 text-3xl font-extrabold">
      {test.title}
    </h1>

    <p className="mt-3 text-[#68766D]">
      Total questions: {test.questions.length}
    </p>

    <div className="mt-8 space-y-4">
  {currentQuestion && (
  <>
    <div className="mt-8 flex items-center justify-between">
      <p className="font-bold">
        Question {currentIndex + 1} of {totalQuestions}
      </p>

      <span className="rounded-full bg-[#E8EFE4] px-3 py-1 text-xs font-bold text-[#28634A]">
        {currentQuestion.difficulty}
      </span>
    </div>

    <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8EFE4]">
      <div
        className="h-full rounded-full bg-[#28634A] transition-all"
        style={{
          width: `${((currentIndex + 1) / totalQuestions) * 100}%`,
        }}
      />
    </div>
    <div className="mt-8 rounded-xl border border-[#E1E8DE] bg-[#F7F6EF] p-5">
  <div className="flex items-center justify-between">
    <h3 className="font-bold">Question palette</h3>

    <p className="text-sm text-[#68766D]">
      {answeredCount}/{totalQuestions} answered
    </p>
  </div>

  <div className="mt-4 grid grid-cols-5 gap-3 sm:grid-cols-8">
    {test.questions.map((question, index) => {
      const isAnswered = answers[question._id] !== undefined &&
        answers[question._id] !== null;

      const isCurrent = currentIndex === index;

      return (
        <button
          key={question._id}
          onClick={() => setCurrentIndex(index)}
          className={`h-10 rounded-lg border text-sm font-bold transition ${
            isCurrent
              ? "border-[#193B32] ring-2 ring-[#56815C]"
              : isAnswered
                ? "border-[#28634A] bg-[#28634A] text-white"
                : "border-[#E1E8DE] bg-white text-[#68766D]"
          }`}
        >
          {index + 1}
        </button>
      );
    })}
  </div>

  <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#68766D]">
    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded bg-[#28634A]" />
      Answered
    </span>

    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded border border-[#E1E8DE] bg-white" />
      Unanswered
    </span>
  </div>
</div>


    <h2 className="mt-8 text-xl font-bold leading-8">
      {currentQuestion.question}
    </h2>

    <div className="mt-6 space-y-3">
      {currentQuestion.options.map((option, index) => {
        const isSelected = selectedAnswer === index;

        return (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
              isSelected
                ? "border-[#28634A] bg-[#E8EFE4] text-[#193B32]"
                : "border-[#E1E8DE] bg-white hover:border-[#56815C]"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F6EF] text-sm font-bold">
              {String.fromCharCode(65 + index)}
            </span>

            <span className="text-sm font-medium">
              {option.text}
            </span>
          </button>
        );
      })}
    </div>

    <div className="mt-8 flex justify-between">
      <button
        onClick={() =>
          setCurrentIndex((previous) => previous - 1)
        }
        disabled={currentIndex === 0}
        className="rounded-xl border border-[#E1E8DE] px-6 py-3 font-semibold disabled:opacity-40"
      >
        Previous
      </button>

     {currentIndex === totalQuestions - 1 ? (
 <button
  onClick={() => setShowSubmitModal(true)}
  className="rounded-lg bg-[#28634A] px-6 py-3 font-semibold text-white hover:bg-[#193B32]"
>
  Submit Test
</button>
) : (
  <button
    onClick={() => setCurrentIndex((prev) => prev + 1)}
    className="rounded-lg bg-[#28634A] px-6 py-3 text-white hover:bg-[#193B32]"
  >
    Next
  </button>
)}
    </div>
  </>
)}
    </div>
  </>
) : null}
        </section>
      </div>
      {showSubmitModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="text-xl font-bold text-[#193B32]">
        Submit Your Test?
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Are you sure you want to submit this test? You cannot change your
        answers after submission.
      </p>

      <div className="my-6 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#E8EFE4] p-4 text-center">
          <p className="text-2xl font-bold text-[#28634A]">
            {answeredCount}
          </p>
          <p className="text-sm text-gray-600">Answered</p>
        </div>

        <div className="rounded-xl bg-red-50 p-4 text-center">
          <p className="text-2xl font-bold text-red-600">
            {totalQuestions - answeredCount}
          </p>
          <p className="text-sm text-gray-600">Unanswered</p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setShowSubmitModal(false)}
          disabled={isSubmitting}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          onClick={async () => {
            setIsSubmitting(true);
            await handleSubmitTest();
          }}
          disabled={isSubmitting}
          className="flex-1 rounded-lg bg-[#28634A] px-4 py-3 font-semibold text-white hover:bg-[#193B32] disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Confirm Submit"}
        </button>
      </div>
    </div>
  </div>
)}
    </main>
  );
}

export default function TestAttemptPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF] text-[#28634A]">
          Preparing your test...
        </main>
      }
    >
      <TestAttemptContent />
    </Suspense>
  );
}
