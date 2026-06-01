import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import GoogleLoginButton from "../components/GoogleLoginButton";
import { signup } from "../redux/slices/authSlice";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const submit = async (event) => {
    event.preventDefault();
    const result = await dispatch(signup(form));
    if (!result.error) navigate("/app");
  };

  return (
    <form onSubmit={submit} className="panel w-full max-w-md">
      <h1 className="text-3xl font-black">Create account</h1>
      <p className="mt-2 text-sm text-slate-500">Start generating notes from your syllabus.</p>
      <div className="mt-6 space-y-4">
        <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" type="password" placeholder="Password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      </div>
      {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
      <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Creating..." : "Create workspace"}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
      <GoogleLoginButton label="Sign up with Google" />
      <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link className="font-bold text-brand" to="/login">Login</Link></p>
    </form>
  );
}
