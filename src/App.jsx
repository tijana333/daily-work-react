import { useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Workspace from "./components/Workspace/Workspace";
import EntryForm from "./components/EntryForm/EntryForm";
import EntriesList from "./components/EntriesList/EntriesList";
import Heatmap from "./components/Heatmap/Heatmap";

function App() {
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
      </Routes>
    </Workspace>
  );
}

export default App;
