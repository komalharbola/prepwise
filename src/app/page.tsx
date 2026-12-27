
import Link from "next/link";
import CategoriesSection from "@/components/home/CategoriesSection";
import MockTestsSection from "@/components/home/MockTestsSection";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Code2,
  Target,
  Trophy,
  Clock3,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Play,
  GraduationCap,
  Zap,
} from "lucide-react";

const categories = [
  {
    title: "Quantitative Aptitude",
    description: "Improve your numerical ability and problem-solving skills.",
    icon: Brain,
    questions: "Number System, Arithmetic & more",
    color: "bg-[#E8EFE4]",
    iconColor: "text-[#28634A]",
    slug: "quantitative-aptitude",
  },
  {
    title: "Logical Reasoning",
    description: "Develop logical thinking and analytical abilities.",
    icon: Target,
    questions: "Puzzles, Series & more",
    color: "bg-[#F3EBDD]",
    iconColor: "text-[#9B7138]",
    slug: "logical-reasoning",
  },
  {
    title: "Verbal Ability",
    description: "Strengthen your English and communication skills.",
    icon: BookOpen,
    questions: "Grammar, Vocabulary & more",
    color: "bg-[#E9EAF5]",
    iconColor: "text-[#6265A5]",
    slug: "verbal-ability",
  },
  {
    title: "Programming",
    description: "Practice programming concepts and technical questions.",
    icon: Code2,
    questions: "C++, JavaScript & more",
    color: "bg-[#F4E8E8]",
    iconColor: "text-[#A65C5C]",
    slug: "programming-fundamentals",
  },
];

const features = [
  {
    icon: Target,
    title: "Practice with purpose",
    description: "Build strong fundamentals with carefully organized practice questions.",
  },
  {
    icon: Clock3,
    title: "Timed mock tests",
    description: "Experience real test conditions and improve your time management.",
  },
  {
    icon: Trophy,
    title: "Track your progress",
    description: "Understand your performance and identify areas to improve.",
  },
];

const stats = [
  { value: "4", label: "Learning categories" },
  { value: "8+", label: "Practice topics" },
  { value: "9+", label: "Practice questions" },
  { value: "4", label: "Mock tests" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7F6EF] text-[#193B32]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E5E8DF] bg-[#F7F6EF]/95 backdrop-blur-md">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#214D3B] text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <p className="text-xl font-extrabold tracking-tight">PrepWise</p>
              <p className="text-[9px] font-semibold tracking-[2px] text-[#718078]">
                LEARN · PRACTICE · IMPROVE
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link href="#categories" className="text-sm font-medium text-[#53665D] transition hover:text-[#214D3B]">
              Categories
            </Link>
            <Link href="#tests" className="text-sm font-medium text-[#53665D] transition hover:text-[#214D3B]">
              Mock Tests
            </Link>
            <Link href="#features" className="text-sm font-medium text-[#53665D] transition hover:text-[#214D3B]">
              Why PrepWise
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden text-sm font-semibold text-[#214D3B] sm:block">
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#214D3B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#193B32]"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#E5EBDD] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#EDE9D9] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:px-12">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#DCE5D8] bg-white/70 px-4 py-2 text-xs font-semibold text-[#426B4B]">
              <Sparkles size={15} />
              YOUR JOURNEY TO BETTER PREPARATION STARTS HERE
            </div>

            <h1 className="max-w-2xl text-5xl leading-[1.12] font-extrabold tracking-tight sm:text-6xl lg:text-[68px]">
              Prepare smarter.
              <span className="mt-2 block text-[#56815C]">
                Achieve more.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#68766D] sm:text-lg">
              Build confidence, sharpen your skills, and get ready for your
              next opportunity with structured practice and mock tests.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="#categories"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#214D3B] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#214D3B]/15 transition hover:-translate-y-0.5 hover:bg-[#193B32]"
              >
                Explore categories
                <ArrowRight size={18} />
              </Link>

              <Link
                href="#tests"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DFD5] bg-white px-7 py-4 text-sm font-bold text-[#214D3B] transition hover:border-[#214D3B]"
              >
                <Play size={17} />
                Explore mock tests
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-[#68766D]">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#56815C]" />
                Structured learning
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#56815C]" />
                Timed practice
              </span>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-5 -top-7 h-28 w-28 rounded-full border border-[#DCE5D8]" />
            <div className="absolute -bottom-7 -left-7 h-24 w-24 rounded-full bg-[#E8EFE4]" />

            <div className="relative rounded-[30px] border border-[#E5E8DF] bg-white p-5 shadow-[0_25px_80px_-30px_rgba(25,59,50,0.25)] sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">Your learning space</p>
                  <p className="mt-1 text-xs text-[#89948D]">Small steps. Big progress.</p>
                </div>
                <div className="rounded-xl bg-[#E8EFE4] p-3 text-[#426B4B]">
                  <GraduationCap size={23} />
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-[#214D3B] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/70">READY TO PRACTICE?</span>
                  <Zap size={19} className="text-[#D6E6B9]" />
                </div>
                <h3 className="mt-4 text-2xl font-bold">Your next goal starts today.</h3>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  Choose a topic, solve questions and keep improving.
                </p>
                <Link href="#categories" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#D6E6B9]">
                  Start learning <ArrowRight size={16} />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F3F5EF] p-4">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E0EBDD] text-[#426B4B]">
                    <BookOpen size={19} />
                  </div>
                  <p className="text-xl font-extrabold">Learn</p>
                  <p className="mt-1 text-xs text-[#849087]">Understand concepts</p>
                </div>
                <div className="rounded-2xl bg-[#F3F5EF] p-4">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0E8D9] text-[#9B7138]">
                    <Target size={19} />
                  </div>
                  <p className="text-xl font-extrabold">Practice</p>
                  <p className="mt-1 text-xs text-[#849087]">Test your skills</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-[#E5E8DF] bg-white/65">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-7 px-5 py-10 sm:px-8 md:grid-cols-4 lg:px-12">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-extrabold tracking-tight text-[#214D3B]">{stat.value}</p>
              <p className="mt-1 text-sm text-[#7A877F]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

{/* Categories */}
<CategoriesSection />

{/* Mock tests */}
<MockTestsSection />

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[2px] text-[#56815C]">WHY PREPWISE</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Everything you need to improve.
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#78847C] sm:text-base">
            A focused learning experience designed to help you prepare with confidence.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="rounded-2xl border border-[#E5E8DF] bg-white p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8EFE4] text-[#426B4B]">
                  <Icon size={23} />
                </div>
                <h3 className="mt-6 text-lg font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#7A877F]">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#214D3B] px-7 py-14 text-center text-white sm:px-14 sm:py-16">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <Sparkles size={24} className="text-[#D6E6B9]" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your next opportunity is waiting.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
            Start preparing today. Stay consistent, keep practicing and move closer to your goals.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#F7F6EF] px-7 py-4 text-sm font-bold text-[#214D3B] transition hover:bg-white"
          >
            Get started for free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E8DF] bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <div>
            <p className="text-lg font-extrabold">PrepWise</p>
            <p className="mt-1 text-xs text-[#89948D]">LEARN · PRACTICE · IMPROVE</p>
          </div>
          <p className="text-xs text-[#89948D]">
           © 2026 PrepWise. Built for better learning.
          </p>
          <Link href="#top" className="text-sm font-semibold text-[#426B4B]">
            Back to top ↑
          </Link>
        </div>
      </footer>
    </main>
  );
}
