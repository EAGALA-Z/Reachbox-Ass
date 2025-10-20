import React from 'react';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
  return (
    <header style={{
      backgroundColor: '#1e90ff',
      padding: '15px 30px',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between'
    }}>
      <h1>Email Dashboard</h1>
      <nav>
        <Link to="/" style={{ marginRight: '20px', color: 'white' }}>Home</Link>
        <Link to="/emails" style={{ color: 'white' }}>Emails</Link>
      </nav>
    </header>
  );
};

export default Header;
