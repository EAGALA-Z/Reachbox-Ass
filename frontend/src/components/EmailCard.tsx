import React from 'react';
import { RawEmail } from '../types/email';
import { Link } from 'react-router-dom';

interface Props {
  email: RawEmail;
}

const EmailCard: React.FC<Props> = ({ email }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '15px',
      marginBottom: '15px',
      borderRadius: '8px',
      boxShadow: '0 0 5px rgba(0,0,0,0.1)'
    }}>
      <Link to={`/emails/${email.id}`}>
        <h3>{email.subject}</h3>
      </Link>
      <p><strong>From:</strong> {email.from}</p>
      <p><strong>Snippet:</strong> {email.snippet}</p>
    </div>
  );
};

export default EmailCard;
