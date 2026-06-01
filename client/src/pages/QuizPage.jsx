import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Clock, Loader2 } from "lucide-react";
import { api } from "../services/api";

export default function QuizPage() {
  const { topic } = useParams();
  const decodedTopic = decodeURIComponent(topic);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [seconds, setSeconds] = useState(600);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const buildQuiz = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});
    setSeconds(600);

    try {
      const { data } = await api.post("/quiz/generate", { topic: decodedTopic, count: 8 });
      setQuiz(data.quiz);
      if (!data.quiz?.questions?.length) setError("No quiz questions were generated. Please try again.");
    } catch (err) {
      setError(err.response?.data?.message || "Quiz generation failed. Please try again.");
      setQuiz(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buildQuiz();
  }, [decodedTopic]);

  useEffect(() => {
    if (!quiz || result) return undefined;
    const timer = setInterval(() => setSeconds((value) => Math.max(value - 1, 0)), 1000);
    return () => clearInterval(timer);
  }, [quiz, result]);

  const timeLabel = useMemo(() => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`, [seconds]);

  const submit = async () => {
    if (!quiz?.questions?.length) return;
    const { data } = await api.post(`/quiz/${quiz._id}/submit`, { answers });
    setResult(data.performance);
    setQuiz(data.quiz);
  };

  if (loading) return <div className="panel flex items-center gap-3"><Loader2 className="animate-spin" /> Building quiz...</div>;

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold uppercase text-mint">Timed quiz</p>
          <h2 className="text-3xl font-black">{decodedTopic}</h2>
        </div>
        <div className="btn-secondary"><Clock size={18} /> {timeLabel}</div>
      </div>

      {result && (
        <div className="panel border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40">
          <h3 className="text-xl font-black">Result: {result.score}/{result.total}</h3>
          <p className="mt-2 text-sm font-semibold">Performance: {result.percentage}%</p>
        </div>
      )}

      {error && (
        <div className="panel border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="font-semibold">{error}</p>
          <button className="btn-primary mt-4" onClick={buildQuiz} disabled={loading}>
            {loading ? "Generating..." : "Generate quiz again"}
          </button>
        </div>
      )}

      <div className="space-y-4">
        {quiz?.questions?.map((question, index) => (
          <div className="panel" key={`${question.question}-${index}`}>
            <p className="font-bold">{index + 1}. {question.question}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {question.options.map((option) => (
                <label key={option} className={`rounded-lg border p-3 text-sm font-semibold ${answers[index] === option ? "border-brand bg-blue-50 text-brand dark:bg-blue-950/40" : "border-slate-200 dark:border-slate-800"}`}>
                  <input className="mr-2" type="radio" name={`q-${index}`} checked={answers[index] === option} onChange={() => setAnswers({ ...answers, [index]: option })} disabled={Boolean(result)} />
                  {option}
                </label>
              ))}
            </div>
            {result && <p className={`mt-3 text-sm font-semibold ${question.isCorrect ? "text-emerald-600" : "text-rose-600"}`}>Correct answer: {question.answer}. {question.explanation}</p>}
          </div>
        ))}
      </div>

      {!result && quiz?.questions?.length > 0 && <button className="btn-primary" onClick={submit}>Submit quiz</button>}
    </section>
  );
}
