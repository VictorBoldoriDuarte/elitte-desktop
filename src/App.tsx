import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { TurmasProvider } from './contexts/TurmasContext';
import { CompaniesProvider } from './contexts/CompaniesContext';
import { ToastProvider } from './components/Toast/ToastProvider';
import AppLayout from './components/Layout/AppLayout';
import TurmasHome from './pages/TurmasHome';
import TurmaWizard from './components/TurmaWizard/TurmaWizard';
import TurmaDetail from './pages/TurmaDetail';
import SettingsPage from './pages/SettingsPage';
import Dashboard from './pages/Dashboard';
import AlunosPage from './pages/AlunosPage';
import SplashVideo from './components/SplashVideo/SplashVideo';

export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <>
      {!splashDone && <SplashVideo onDone={() => setSplashDone(true)} />}
      <ToastProvider>
        <TurmasProvider>
          <CompaniesProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<TurmasHome />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/alunos" element={<AlunosPage />} />
                <Route path="/turma/nova" element={<TurmaWizard />} />
                <Route path="/turma/:editId/editar" element={<TurmaWizard editMode />} />
                <Route path="/turma/:id" element={<TurmaDetail />} />
                <Route path="/configuracoes" element={<SettingsPage />} />
              </Route>
            </Routes>
          </CompaniesProvider>
        </TurmasProvider>
      </ToastProvider>
    </>
  );
}
