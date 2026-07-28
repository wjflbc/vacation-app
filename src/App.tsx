import { Navigate, Route, Routes } from 'react-router-dom';
import { HashRouter } from 'react-router-dom';
import CreateScreen from './screens/CreateScreen';
import PlanBuilderScreen from './screens/PlanBuilderScreen';
import MyPlansScreen from './screens/MyPlansScreen';
import PlanDetailScreen from './screens/PlanDetailScreen';
import CalendarScreen from './screens/CalendarScreen';

function OAuthCallback() {
  return (
    <div className="flex items-center justify-center min-h-screen text-on-surface-variant">
      Авторизація... це вікно можна закрити.
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/create" replace />} />
        <Route path="/create" element={<CreateScreen />} />
        <Route path="/plan-builder" element={<PlanBuilderScreen />} />
        <Route path="/plans" element={<MyPlansScreen />} />
        <Route path="/plan/:id" element={<PlanDetailScreen />} />
        <Route path="/calendar" element={<CalendarScreen />} />
        <Route path="/oauth/callback" element={<OAuthCallback />} />
        <Route path="*" element={<Navigate to="/create" replace />} />
      </Routes>
    </HashRouter>
  );
}
