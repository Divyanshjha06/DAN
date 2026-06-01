import { createBrowserRouter, Navigate } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import UploadSyllabus from "./pages/UploadSyllabus";
import TopicPage from "./pages/TopicPage";
import QuizPage from "./pages/QuizPage";
import TutorChat from "./pages/TutorChat";
import Profile from "./pages/Profile";

const requireToken = () => localStorage.getItem("studyai_token");

function Protected({ children }) {
  return requireToken() ? children : <Navigate to="/login" replace />;
}

export const router = createBrowserRouter([
  { path: "/", element: <Landing />, errorElement: <ErrorBoundary /> },
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> }
    ]
  },
  {
    path: "/app",
    element: (
      <Protected>
        <AppLayout />
      </Protected>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "upload", element: <UploadSyllabus /> },
      { path: "topic/:topic", element: <TopicPage /> },
      { path: "quiz/:topic", element: <QuizPage /> },
      { path: "tutor", element: <TutorChat /> },
      { path: "profile", element: <Profile /> }
    ]
  }
]);
