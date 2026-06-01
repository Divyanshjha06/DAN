import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bookmark, Download, Loader2, Play, Wand2 } from "lucide-react";
import { api } from "../services/api";

export default function TopicPage() {
  const { topic } = useParams();
  const decodedTopic = decodeURIComponent(topic);
  const [difficulty, setDifficulty] = useState("intermediate");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const response = await api.get(`/content/topic/${encodeURIComponent(decodedTopic)}`);
    setData(response.data);
  };

  const generate = async () => {
    setLoading(true);
    const response = await api.post("/content/generate", { topic: decodedTopic, difficulty });
    setData(response.data);
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [decodedTopic]);

  const note = data?.note;
  const questions = data?.questions;
  const meta = data?.meta;
  const generationError = meta?.generationError;

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold uppercase text-mint">Topic workspace</p>
          <h2 className="text-3xl font-black">{decodedTopic}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="input w-44" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button className="btn-primary" onClick={generate} disabled={loading}>{loading ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />} Generate</button>
          <Link className="btn-secondary" to={`/app/quiz/${encodeURIComponent(decodedTopic)}`}>Quiz</Link>
        </div>
      </div>

      {!note ? (
        <div className="panel text-center">
          <p className="font-bold">No generated content yet</p>
          <p className="mt-2 text-sm text-slate-500">Choose a difficulty and generate notes, questions, flashcards, and videos.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <article className="panel">
            {meta?.aiProvider === "local-fallback" && (
              <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {generationError
                  ? `NVIDIA generation failed, so DAN generated enhanced local study material. Backend error: ${generationError}`
                  : "NVIDIA is not configured on the backend, so DAN generated enhanced local study material. Add NVIDIA_API_KEY in server/.env for real AI notes and questions."}
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-black">AI-generated notes</h3>
              <div className="flex gap-2">
                <button className="btn-secondary px-3" aria-label="Bookmark"><Bookmark size={18} /></button>
                <button className="btn-secondary px-3" onClick={() => window.print()} aria-label="Download"><Download size={18} /></button>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-700 dark:text-slate-200">{note.generatedNotes}</p>
            <h4 className="mt-6 font-black">Summary</h4>
            <p className="mt-2 text-slate-600 dark:text-slate-300">{note.summary}</p>
            {note.formulas?.length > 0 && <div className="mt-6"><h4 className="font-black">Formulas</h4><ul className="mt-2 list-disc pl-5">{note.formulas.map((item) => <li key={item}>{item}</li>)}</ul></div>}
            {note.flashcards?.length > 0 && (
              <div className="mt-6">
                <h4 className="font-black">Flashcards</h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {note.flashcards.map((card) => (
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800" key={card.front}>
                      <p className="text-sm font-bold">{card.front}</p>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{card.back}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
          <aside className="space-y-6">
            <div className="panel">
              <h3 className="text-xl font-black">Practice questions</h3>
              <div className="mt-4 space-y-4">
                {questions?.MCQs?.map((mcq, index) => (
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800" key={mcq.question}>
                    <p className="font-semibold">{index + 1}. {mcq.question}</p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {mcq.options?.map((option) => <li key={option}>- {option}</li>)}
                    </ul>
                    <p className="mt-3 text-sm font-bold text-brand">Answer: {mcq.answer}</p>
                    {mcq.explanation && <p className="mt-1 text-sm text-slate-500">{mcq.explanation}</p>}
                  </div>
                ))}
              </div>
            </div>
            {questions?.subjectiveQuestions?.length > 0 && (
              <div className="panel">
                <h3 className="text-xl font-black">Long-answer practice</h3>
                <div className="mt-4 space-y-4">
                  {questions.subjectiveQuestions.map((item, index) => (
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800" key={item.question}>
                      <p className="font-semibold">{index + 1}. {item.question}</p>
                      <p className="mt-2 text-sm text-slate-500">{item.modelAnswer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="panel">
              <h3 className="text-xl font-black">YouTube videos</h3>
              <div className="mt-4 space-y-3">
                {note.videos?.map((video) => (
                  <a className="flex gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800" href={video.url} target="_blank" rel="noreferrer" key={video.url}>
                    <Play className="mt-1 shrink-0 text-coral" size={18} />
                    <span><span className="block text-sm font-bold">{video.title}</span><span className="text-xs text-slate-500">{video.channel}</span></span>
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
