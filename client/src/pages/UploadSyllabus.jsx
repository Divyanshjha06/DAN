import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileUp } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { uploadSyllabus } from "../redux/slices/syllabusSlice";
import TopicCard from "../components/TopicCard";

export default function UploadSyllabus() {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const dispatch = useDispatch();
  const { active, error } = useSelector((state) => state.syllabus);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setMessage("");
    const result = await dispatch(uploadSyllabus({
      file,
      onUploadProgress: (event) => setProgress(Math.round((event.loaded * 100) / (event.total || 1)))
    }));
    setMessage(result.error ? "Upload failed" : "Syllabus processed successfully");
  }, [dispatch]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024
  });

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-3xl font-black">Upload syllabus</h2>
        <p className="mt-1 text-slate-500">Drop a PDF and DAN will extract a chapter-wise learning map.</p>
      </div>
      <div {...getRootProps()} className={`grid min-h-72 cursor-pointer place-items-center rounded-lg border-2 border-dashed p-8 text-center transition ${isDragActive ? "border-brand bg-blue-50 dark:bg-blue-950/30" : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
        <input {...getInputProps()} />
        <div>
          <FileUp className="mx-auto text-brand" size={42} />
          <p className="mt-4 text-lg font-bold">Drop your syllabus PDF here</p>
          <p className="mt-2 text-sm text-slate-500">PDF only, up to 10 MB</p>
        </div>
      </div>
      {progress > 0 && <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-3 rounded-full bg-brand" style={{ width: `${progress}%` }} /></div>}
      {(message || error) && <p className="rounded-lg bg-blue-50 p-3 text-sm font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-200">{error || message}</p>}
      {active?.extractedTopics?.length > 0 && (
        <div className="panel">
          <h3 className="text-xl font-black">Extracted topics</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {active.extractedTopics.map((topic) => <TopicCard key={topic.title} topic={topic} />)}
          </div>
        </div>
      )}
    </section>
  );
}
