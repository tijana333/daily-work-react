import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./auth/AuthPage";
import { useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Workspace from "./components/Workspace/Workspace";
import EntryForm from "./components/EntryForm/EntryForm";
import EntriesList from "./components/EntriesList/EntriesList";
import Heatmap from "./components/Heatmap/Heatmap";

function App() {
  const { mode, user, journal } = useAuth();
  const { pathname, state } = useLocation();
  const authPage = pathname === "/login" || pathname === "/register";
  if (mode === "checking")
    return (
      <main className="session-check" role="status">
        <LoaderCircle className="spinner" />
        Checking your session…
      </main>
    );
  if (!journal) {
    return authPage ? (
      <AuthPage key={pathname} register={pathname === "/register"} />
    ) : (
      <Navigate to="/login" replace state={{ from: pathname }} />
    );
  }
  if (authPage)
    return (
      <Navigate
        to={["/entries", "/overview"].includes(state?.from) ? state.from : "/"}
        replace
      />
    );
  return <Journal key={user?._id ?? mode} />;
}

function Journal() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [entryToEdit, setEntryToEdit] = useState(null);
  const [previousPath, setPreviousPath] = useState(pathname);

  // A browser back navigation should never reopen an old edit.
  if (pathname !== previousPath) {
    setPreviousPath(pathname);
    if (pathname !== "/") setEntryToEdit(null);
  }

  function editEntry(entry) {
    setEntryToEdit(entry);
    navigate("/");
  }

  return (
    <Workspace>
      <Routes>
        <Route path="/" element={<EntryForm entryToEdit={entryToEdit} />} />
        <Route path="/overview" element={<Heatmap />} />
        <Route path="/entries" element={<EntriesList onEdit={editEntry} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Workspace>
  );
}

export default App;
