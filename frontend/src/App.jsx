import { useState } from 'react';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return { token, user: user ? JSON.parse(user) : null };
  });

  const handleLogin = ({ user, token }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ user, token });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ user: null, token: null });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">E-learn Multi-Institute</h1>
            <p className="text-slate-600">React + Vite + Tailwind admin interface</p>
          </div>
          {auth.user && <span className="rounded-full bg-white px-4 py-2 text-sm shadow">{auth.user.name}</span>}
        </header>

        {!auth.user ? <LoginForm onLogin={handleLogin} /> : <Dashboard user={auth.user} onLogout={handleLogout} />}
      </div>
    </div>
  );
}

export default App;
