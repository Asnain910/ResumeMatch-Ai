import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import ResultsPage from './pages/ResultsPage';
import JobsPage from './pages/JobsPage';

export default function App() {
    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/results/:resumeId" element={<ResultsPage />} />
                <Route path="/jobs" element={<JobsPage />} />
            </Routes>
        </>
    );
}
