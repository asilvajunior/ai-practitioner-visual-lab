import { Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { TopicPage } from './pages/TopicPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/topico/:id" element={<TopicPage />} />
      <Route path="*" element={<Dashboard />} />
    </Routes>
  );
}
