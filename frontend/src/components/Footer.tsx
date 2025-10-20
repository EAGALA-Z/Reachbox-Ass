import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer style={{
      backgroundColor: '#1e90ff',
      padding: '10px 30px',
      color: 'white',
      textAlign: 'center'
    }}>
      &copy; {new Date().getFullYear()} Reachbox Project
    </footer>
  );
};

export default Footer;
