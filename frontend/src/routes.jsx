/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Landing from "@/pages/Landing";
import Resumes from "@/pages/Resumes";
import ResumeDetail from "@/pages/ResumeDetail";
import Insights from "@/pages/Insights";
import Versions from "@/pages/Versions";
import History from "@/pages/History";
import Settings from "@/pages/Settings";
import Jobs from "@/pages/Jobs";
import Quiz from "@/pages/Quiz";
import { useAuth } from "@/context/AuthContext";

const Export = lazy(() => import("@/pages/Export"));
const Tailoring = lazy(() => import("@/pages/Tailoring"));

function ProtectedShell() {
    const { user, loading } = useAuth();
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--ink-muted)] text-sm">
                Loading...
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;
    return <AppShell />;
}

function PublicRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--ink-muted)] text-sm">
                Loading...
            </div>
        );
    }
    if (user) return <Navigate to="/dashboard" replace />;
    return children;
}

export const router = createBrowserRouter([
    { path: "/", element: <Landing /> },
    { path: "/login", element: <PublicRoute><Login /></PublicRoute> },
    { path: "/register", element: <PublicRoute><Register /></PublicRoute> },
    {
        path: "/",
        element: <ProtectedShell />,
        children: [
            { path: "dashboard", element: <Dashboard /> },
            { path: "resumes", element: <Resumes /> },
            { path: "resumes/:id", element: <ResumeDetail /> },
            {
                path: "resumes/:id/export",
                element: (
                    <Suspense
                        fallback={
                            <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center text-sm text-[var(--ink-muted)] animate-pulse">
                                Loading PDF Engine...
                            </div>
                        }
                    >
                        <Export />
                    </Suspense>
                ),
            },
            { path: "insights", element: <Insights /> },
            { path: "versions", element: <Versions /> },
            { path: "history", element: <History /> },
            { path: "settings", element: <Settings /> },
            {
                path: "tailoring",
                element: (
                    <Suspense
                        fallback={
                            <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center text-sm text-[var(--ink-muted)] animate-pulse">
                                Loading Tailoring Studio...
                            </div>
                        }
                    >
                        <Tailoring />
                    </Suspense>
                ),
            },
            { path: "jobs", element: <Jobs /> },
            { path: "quiz", element: <Quiz /> },
        ],
    },
    { path: "*", element: <Navigate to="/" replace /> },
]);
