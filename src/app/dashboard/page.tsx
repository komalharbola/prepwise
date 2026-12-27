
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Bookmark,
  CheckCircle,
  Clock,
  FileText,
  LogOut,
  Target,
  Trophy,
  TrendingUp,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface DashboardData {
  statistics: {
    totalTestsAttempted: number;
    testsPassed: number;
    totalBookmarks: number;
    averageScore: number;
  };
  recentAttempts: {
    _id: string;
    totalQuestions: number;
    correctAnswers: number;
    percentage: number;
    isPassed: boolean;
    timeTakenSeconds: number;
    completedAt: string;
    test: {
      title: string;
      slug: string;
    };
  }[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        // Check whether the user is logged in
        const userResponse = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        const userResult = await userResponse.json();

        if (!userResponse.ok) {
          router.replace("/login");
          return;
        }

        setUser(userResult.data.user);

        // Fetch dashboard statistics
        const dashboardResponse = await fetch("/api/dashboard", {
          credentials: "include",
          cache: "no-store",
        });

        const dashboardResult = await dashboardResponse.json();

        if (!dashboardResponse.ok) {
          setError(
            dashboardResult.message || "Unable to load dashboard"
          );
          return;
        }

        setDashboard(dashboardResult.data);
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Logout failed. Please try again.");
    }
  }

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6EF]">
        <Loader2 className="animate-spin text-[#28634A]" size={32} />
      </main>
    );
  }

  if (error || !dashboard || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6EF] px-4">
        <p className="text-center text-red-600">
          {error || "Unable to load dashboard"}
        </p>
        <Link
          href="/login"
          className="mt-4 rounded-xl bg-[#28634A] px-6 py-3 text-white"
        >
          Go to Login
        </Link>
      </main>
    );
  }

  const stats = [
    {
      title: "Tests Attempted",
      value: dashboard.statistics.totalTestsAttempted,
      icon: FileText,
      description: "Total completed tests",
    },
    {
      title: "Tests Passed",
      value: dashboard.statistics.testsPassed,
      icon: Trophy,
      description: "Successfully completed",
    },
    {
      title: "Average Score",
      value: `${dashboard.statistics.averageScore}%`,
      icon: Target,
      description: "Across all your tests",
    },
    {
      title: "Bookmarks",
      value: dashboard.statistics.totalBookmarks,
      icon: Bookmark,
      description: "Saved questions",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F6EF]">
      {/* Navigation */}
      <header className="border-b border-[#E1E8DE] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-[#193B32]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#28634A] text-white">
              P
            </span>
            PrepWise
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-[#E1E8DE] px-4 py-2 text-sm font-semibold text-[#193B32] transition hover:bg-[#F7F6EF]"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome section */}
        <section className="mb-10 rounded-3xl bg-[#193B32] p-8 text-white sm:p-10">
          <p className="mb-3 text-sm font-medium text-[#B9D4B7]">
            YOUR LEARNING DASHBOARD
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Welcome back, {user.name}!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#D5E3D3]">
            Keep practicing, track your progress, and move one step closer
            to your goals.
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#193B32] transition hover:bg-[#E8EFE4]"
          >
            Explore Practice
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#193B32]">
              Your Progress
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Here's how you're performing so far.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#E1E8DE] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EFE4] text-[#28634A]">
                      <Icon size={20} />
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-[#193B32]">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick links */}
        <section className="mb-10">
          <h2 className="mb-5 text-2xl font-bold text-[#193B32]">
            Quick Actions
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            <Link
              href="/"
              className="group flex items-center justify-between rounded-2xl border border-[#E1E8DE] bg-white p-6 transition hover:border-[#28634A]"
            >
              <div>
                <BookOpen className="mb-3 text-[#28634A]" size={24} />
                <h3 className="font-bold text-[#193B32]">
                  Practice Questions
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Improve your knowledge
                </p>
              </div>
              <ArrowRight className="text-gray-400 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/"
              className="group flex items-center justify-between rounded-2xl border border-[#E1E8DE] bg-white p-6 transition hover:border-[#28634A]"
            >
              <Target className="text-[#28634A]" size={24} />
              <div className="flex-1 px-4">
                <h3 className="font-bold text-[#193B32]">
                  Mock Tests
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Test your preparation
                </p>
              </div>
              <ArrowRight className="text-gray-400 transition group-hover:translate-x-1" />
            </Link>

            <Link
              href="/"
              className="group flex items-center justify-between rounded-2xl border border-[#E1E8DE] bg-white p-6 transition hover:border-[#28634A]"
            >
              <Bookmark className="text-[#28634A]" size={24} />
              <div className="flex-1 px-4">
                <h3 className="font-bold text-[#193B32]">
                  My Bookmarks
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Review saved questions
                </p>
              </div>
              <ArrowRight className="text-gray-400 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* Recent attempts */}
        <section className="rounded-2xl border border-[#E1E8DE] bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#193B32]">
                Recent Test Attempts
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest completed mock tests.
              </p>
            </div>

            <TrendingUp className="text-[#28634A]" size={24} />
          </div>

          {dashboard.recentAttempts.length === 0 ? (
            <div className="py-12 text-center">
              <FileText
                size={40}
                className="mx-auto mb-4 text-[#A8BBA5]"
              />
              <h3 className="font-semibold text-[#193B32]">
                No tests attempted yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Start your first mock test to track your progress.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex rounded-xl bg-[#28634A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#193B32]"
              >
                Explore Mock Tests
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboard.recentAttempts.map((attempt) => (
                <div
                  key={attempt._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E1E8DE] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-[#193B32]">
                      {attempt.test?.title || "Mock Test"}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {attempt.correctAnswers}/{attempt.totalQuestions} correct
                      answers
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={13} />
                      {formatTime(attempt.timeTakenSeconds)}
                      <span className="mx-1">•</span>
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#193B32]">
                        {Math.round(attempt.percentage)}%
                      </p>
                      <p className="text-xs text-gray-400">Score</p>
                    </div>

                    <span
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        attempt.isPassed
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {attempt.isPassed ? (
                        <CheckCircle size={14} />
                      ) : null}
                      {attempt.isPassed ? "Passed" : "Failed"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-sm text-gray-400">
          Keep learning. Keep improving. Keep growing with PrepWise.
        </footer>
      </div>
    </main>
  );
}
