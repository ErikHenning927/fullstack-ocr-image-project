import { NavLink, Route, Routes } from 'react-router-dom';

import { HistoryPage } from './pages/HistoryPage';
import { UploadPage } from './pages/UploadPage';

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img src="/logo.png" alt="Logo" className="brand-logo" />
          <div>
            <p className="brand-kicker">Registro Serial Number</p>
            <h1>Painel de Produtos</h1>
          </div>
        </div>

        <nav className="nav-tabs">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'tab active' : 'tab')} end>
            Envio
          </NavLink>
          <NavLink to="/historico" className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
            Historico
          </NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<UploadPage />} />
          <Route path="/historico" element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  );
}
