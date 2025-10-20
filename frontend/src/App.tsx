import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import EmailList from './pages/EmailList';
import EmailDetails from './pages/EmailDetails';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  return (
    <div className="app-container">
      <Header />
      <main style={{ padding: '20px', minHeight: '80vh' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/emails" element={<EmailList />} />
          <Route path="/emails/:id" element={<EmailDetails />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
