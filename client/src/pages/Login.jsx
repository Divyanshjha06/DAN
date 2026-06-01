import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import GoogleLoginButton from "../components/GoogleLoginButton";
import { login } from "../redux/slices/authSlice";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const submit = async (event) => {
    event.preventDefault();
    const result = await dispatch(login(form));
    if (!result.error) navigate("/app");
  };

  return (
    <form onSubmit={submit} className="panel w-full max-w-md">
      <h1 className="text-3xl font-black">Login</h1>
      <p className="mt-2 text-sm text-slate-500">Continue your DAN workspace.</p>
      <div className="mt-6 space-y-4">
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      </div>
      {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
      <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
      <GoogleLoginButton />
      <p className="mt-5 text-center text-sm text-slate-500">New here? <Link className="font-bold text-brand" to="/signup">Create account</Link></p>
    </form>
  );
}
