import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Upload } from "lucide-react";
import MetricCard from "../components/MetricCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import TopicCard from "../components/TopicCard";
import { fetchSyllabi } from "../redux/slices/syllabusSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.syllabus);
  const active = items[0];
  const topics = active?.extractedTopics || [];

  useEffect(() => {
    dispatch(fetchSyllabi());
  }, [dispatch]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-black">Dashboard</h2>
          <p className="mt-1 text-slate-500">Track uploads, generated topics, quizzes, and recent study activity.</p>
        </div>
        <Link className="btn-primary" to="/app/upload"><Upload size={18} /> Upload syllabus</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Syllabi" value={items.length} detail="Uploaded course PDFs" />
        <MetricCard label="Topics" value={topics.length} detail="Extracted from latest syllabus" tone="green" />
        <MetricCard label="Readiness" value={topics.length ? "AI Ready" : "Pending"} detail="Generate notes per topic" tone="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
        <div className="panel">
          <h3 className="text-xl font-black">Latest topics</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {loading ? <LoadingSkeleton rows={4} /> : topics.length ? topics.map((topic) => <TopicCard key={`${topic.chapter}-${topic.title}`} topic={topic} />) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center dark:border-slate-700 md:col-span-2">
                <p className="font-bold">No syllabus uploaded yet</p>
                <p className="mt-2 text-sm text-slate-500">Upload a PDF to generate your first learning map.</p>
              </div>
            )}
          </div>
        </div>
        <aside className="panel">
          <h3 className="text-xl font-black">Recent uploads</h3>
          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <div key={item._id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="font-semibold">{item.originalName}</p>
                <p className="text-xs text-slate-500">{item.extractedTopics?.length || 0} topics</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
