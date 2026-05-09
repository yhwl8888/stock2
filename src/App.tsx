import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import StudentList from "./pages/StudentList";
import StudentDetail from "./pages/StudentDetail";
import MistakeBook from "./pages/MistakeBook";
import AITutor from "./pages/AITutor";
import PracticeCenter from "./pages/PracticeCenter";
import ReportPage from "./pages/ReportPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<StudentList />} />
          <Route path="students/:id" element={<StudentDetail />} />
          <Route path="mistakes" element={<MistakeBook />} />
          <Route path="ai-tutor" element={<AITutor />} />
          <Route path="practice" element={<PracticeCenter />} />
          <Route path="reports" element={<ReportPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
