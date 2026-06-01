import { useEffect, useState } from "react";
import { api } from "../services/api";
import MetricCard from "../components/MetricCard";

export default function Profile() {
  const [data, setData] = useState({ progress: {}, quizzes: [] });

  useEffect(() => {
    api.get("/progress").then((response) => setData(response.data)).catch(() => {});
  }, []);

  const completed = data.progress?.completedTopics || [];
  const weak = data.progress?.weakTopics || [];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-3xl font-black">Profile</h2>
        <p className="mt-1 text-slate-500">Progress tracking, quiz history, completed topics, and weak-topic analysis.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Completed topics" value={completed.length} detail="Marked as finished" tone="green" />
        <MetricCard label="Quiz attempts" value={data.quizzes.length} detail="Recent completed quizzes" />
        <MetricCard label="Weak topics" value={weak.length} detail="Needs revision" tone="rose" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <h3 className="text-xl font-black">Weak topics</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {weak.length ? weak.map((item) => <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-700" key={item}>{item}</span>) : <p className="text-sm text-slate-500">No weak topics yet.</p>}
          </div>
        </div>
        <div className="panel">
          <h3 className="text-xl font-black">Quiz performance</h3>
          <div className="mt-4 space-y-3">
            {data.quizzes.map((quiz) => (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800" key={quiz._id}>
                <span className="font-semibold">{quiz.topic}</span>
                <span className="text-sm font-bold text-brand">{quiz.score}/{quiz.total}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
