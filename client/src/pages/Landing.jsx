import { ArrowRight, Bot, FileText, GraduationCap, PlayCircle, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  ["Syllabus to roadmap", "Upload a PDF and get chapter-wise topics, notes, quizzes, and video links.", FileText],
  ["AI tutor", "Ask topic-specific doubts with context from your syllabus.", Bot],
  ["Exam practice", "Generate MCQs, long-answer prompts, flashcards, and timed tests.", GraduationCap],
  ["Built for focus", "Track progress, weak topics, bookmarks, and revision activity.", ShieldCheck]
];

export default function Landing() {
  return (
    <main className="bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" className="flex items-center gap-3 text-xl font-black">
          <span className="grid size-10 place-items-center rounded-lg bg-brand text-white"><Sparkles size={20} /></span>
          DAN
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300 md:flex">
          <a href="#features">Features</a>
          <a href="#testimonials">Results</a>
          <Link to="/login">Login</Link>
        </nav>
        <Link className="btn-primary" to="/signup">Start free <ArrowRight size={16} /></Link>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-sm font-bold uppercase text-mint">AI learning workspace</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight sm:text-6xl">DAN</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Turn any course syllabus into detailed notes, practice questions, quizzes, flashcards, a study plan, and curated video recommendations.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn-primary" to="/signup">Create workspace <ArrowRight size={18} /></Link>
            <Link className="btn-secondary" to="/login"><PlayCircle size={18} /> View dashboard</Link>
          </div>
        </div>
        <div className="panel p-4">
          <div className="rounded-lg bg-slate-950 p-5 text-white">
            <div className="flex items-center justify-between">
              <p className="font-bold">Physics 101 syllabus</p>
              <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold">Processed</span>
            </div>
            <div className="mt-6 grid gap-3">
              {["Kinematics", "Newton's Laws", "Work and Energy", "Momentum"].map((topic, index) => (
                <div key={topic} className="rounded-lg bg-white/10 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{index + 1}. {topic}</span>
                    <span className="text-xs text-blue-200">Notes + Quiz</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white/10">
                    <div className="h-2 rounded-full bg-blue-400" style={{ width: `${45 + index * 12}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-black">Everything after upload is organized for study</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map(([title, text, Icon]) => (
              <div className="rounded-lg border border-slate-200 p-5 dark:border-slate-800" key={title}>
                <Icon className="text-brand" />
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {["My syllabus finally became a plan.", "The quiz feedback makes weak areas obvious.", "Video links save hours of searching."].map((quote) => (
            <blockquote className="panel text-lg font-bold" key={quote}>"{quote}"</blockquote>
          ))}
        </div>
      </section>

      <section className="bg-ink px-4 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-black">Upload once. Study with structure.</h2>
            <p className="mt-2 text-slate-300">Production-ready foundation for an AI education SaaS.</p>
          </div>
          <Link className="btn-primary bg-white text-ink hover:bg-slate-100" to="/signup">Build my notes</Link>
        </div>
      </section>
      <footer className="px-4 py-8 text-center text-sm text-slate-500">DAN © 2026</footer>
    </main>
  );
}
