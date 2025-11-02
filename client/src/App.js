import React, { useState } from 'react';
import './App.css';
import { MapPin, LogIn } from 'lucide-react';
import CitizenPage from './components/CitizenPage';
import RegistrarDashboard from './components/RegistrarDashboard';

function App() {
  const [currentView, setCurrentView] = useState('citizen'); // 'citizen' or 'registrar'

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <div className="logo" onClick={() => setCurrentView('citizen')} style={{ cursor: 'pointer' }}>
            <MapPin className="logo-icon" />
            <div className="logo-text">
              <h1>Digital Land Registry System</h1>
              <p className="tagline">Ministry of Rural Development | Government of India</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="header-badge">
              <div className="gov-badge">🇮🇳 Government of India</div>
              <div className="india-text">Blockchain-Secured Land Records</div>
            </div>
            <button 
              className="registrar-login-btn"
              onClick={() => setCurrentView(currentView === 'registrar' ? 'citizen' : 'registrar')}
            >
              <LogIn size={18} />
              {currentView === 'registrar' ? 'Citizen Portal' : 'Registrar Login'}
            </button>
          </div>
        </div>
      </header>

      {currentView === 'citizen' ? <CitizenPage /> : <RegistrarDashboard />}

      <footer className="footer">
        <div className="footer-content">
          <p>Digital Land Registry System | Ministry of Rural Development</p>
          <p>Government of India | Integrating SVAMITVA, Bhu-Aadhaar & Blockchain Technology</p>
          <div className="footer-links">
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Help & Support</a>
            <a href="#" className="footer-link">Contact Us</a>
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.85rem', opacity: 0.8 }}>
            © {new Date().getFullYear()} Government of India. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
