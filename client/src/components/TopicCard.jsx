import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function TopicCard({ topic }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase text-mint">{topic.chapter || "Chapter"}</p>
          <h3 className="mt-1 font-bold">{topic.title}</h3>
        </div>
        <Sparkles className="text-brand" size={18} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{topic.description || "AI-ready topic extracted from your syllabus."}</p>
      <Link className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand" to={`/app/topic/${encodeURIComponent(topic.title)}`}>
        Open topic <ArrowRight size={16} />
      </Link>
    </article>
  );
}
