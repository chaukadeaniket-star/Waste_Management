import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import Home from './components/Home.js';
import SignIn from './components/SignIn.js';
import SignUp from './components/SignUp.js';
import ForgotPassword from './components/ForgotPassword.js';
import Dashboard from './components/Dashboard.js';
import WastePickup from './components/WastePickup.js';
import Complaints from './components/Complaints.js';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('smwm_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
  }, []);

  const isLoggedIn = user?.signedIn;

  return (
    <Router>
      <div className="app">
        <Header user={user} setUser={setUser} />
        <main className="app-main">
          <Routes>
            <Route path="/" element={isLoggedIn ? <Navigate to="/dashboard" /> : <Home />} />
            <Route path="/signin" element={isLoggedIn ? <Navigate to="/dashboard" /> : <SignIn setUser={setUser} />} />
            <Route path="/signup" element={isLoggedIn ? <Navigate to="/dashboard" /> : <SignUp setUser={setUser} />} />
            <Route path="/forgot-password" element={isLoggedIn ? <Navigate to="/dashboard" /> : <ForgotPassword />} />
            <Route path="/dashboard" element={isLoggedIn ? <Dashboard user={user} /> : <Navigate to="/" />} />
            <Route path="/waste-pickup" element={isLoggedIn ? <WastePickup user={user} /> : <Navigate to="/" />} />
            <Route path="/complaints" element={isLoggedIn ? <Complaints user={user} /> : <Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;