import { BookOpen, Bot, Home, LogOut, Moon, Upload, User, Sun } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { toggleDarkMode } from "../redux/slices/uiSlice";

const links = [
  { to: "/app", label: "Dashboard", icon: Home },
  { to: "/app/upload", label: "Upload", icon: Upload },
  { to: "/app/tutor", label: "AI Tutor", icon: Bot },
  { to: "/app/profile", label: "Profile", icon: User }
];

export default function AppLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { darkMode } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const signOut = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:block">
        <NavLink to="/" className="flex items-center gap-3 px-2 text-xl font-black">
          <span className="grid size-10 place-items-center rounded-lg bg-brand text-white"><BookOpen size={20} /></span>
          DAN
        </NavLink>
        <nav className="mt-8 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} end={to === "/app"} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? "bg-blue-50 text-brand dark:bg-blue-950/60" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Workspace</p>
              <h1 className="text-lg font-bold">Welcome{user?.name ? `, ${user.name}` : ""}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-secondary px-3" onClick={() => dispatch(toggleDarkMode())} aria-label="Toggle theme">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="btn-secondary px-3" onClick={signOut} aria-label="Logout"><LogOut size={18} /></button>
            </div>
          </div>
          <nav className="mt-3 grid grid-cols-4 gap-2 lg:hidden">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} end={to === "/app"} to={to} className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 py-2 text-[11px] font-semibold dark:border-slate-800">
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
