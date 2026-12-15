import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingChatBtn from './components/FloatingChatBtn';
import LandingPage from './pages/LandingPage';

export default function App() {
  const handleOpenChat = () => {
    console.log('Membuka widget chat HINDOM...');
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<LandingPage />} />
          </Routes>
        </main>
        <Footer />
        <FloatingChatBtn onClick={handleOpenChat} />
      </div>
    </Router>
  );
}