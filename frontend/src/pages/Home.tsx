import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div>
      <h2>Welcome to Reachbox Email Dashboard</h2>
      <p>Click below to see all emails.</p>
      <Link to="/emails" style={{ color: 'white', backgroundColor: '#1e90ff', padding: '10px 20px', borderRadius: '5px' }}>
        View Emails
      </Link>
    </div>
  );
};

export default Home;
