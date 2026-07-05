import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import MailList from './components/MailList';
import MailView from './components/MailView';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

function AppShell() {
  const { user } = useAuth();
  const [authPage, setAuthPage] = useState('login'); // 'login' | 'signup'
  const [folder, setFolder] = useState('inbox');
  const [selectedMail, setSelectedMail] = useState(null);

  // Not logged in — show auth pages
  if (!user) {
    if (authPage === 'signup') {
      return <SignupPage onGoLogin={() => setAuthPage('login')} />;
    }
    return <LoginPage onGoSignup={() => setAuthPage('signup')} />;
  }

  // Logged in — show main app
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: 'var(--bg-base)' }}>
      <Sidebar
        active={folder}
        onSelect={f => { setFolder(f); setSelectedMail(null); }}
        onClearCache={() => setSelectedMail(null)}
      />
      <MailList folder={folder} onSelectMail={setSelectedMail} />
      <MailView mail={selectedMail} onBack={() => setSelectedMail(null)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}