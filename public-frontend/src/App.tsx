import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SubmissionProvider } from './context/SubmissionContext';
import { StudentInfoPage } from './pages/StudentInfoPage';
import { QuestionnairePage } from './pages/QuestionnairePage';
import { ThankYouPage } from './pages/ThankYouPage';
import { InvalidSetPage } from './pages/InvalidSetPage';

function App() {
  return (
    <BrowserRouter>
      <SubmissionProvider>
        <div className="container">
          <Routes>
            <Route path="/s/:setId" element={<StudentInfoPage />} />
            <Route path="/s/:setId/questions" element={<QuestionnairePage />} />
            <Route path="/s/:setId/thank-you" element={<ThankYouPage />} />
            <Route path="*" element={<InvalidSetPage />} />
          </Routes>
        </div>
      </SubmissionProvider>
    </BrowserRouter>
  );
}

export default App;
