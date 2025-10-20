import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getEmailById } from '../services/emailService';
import type { RawEmail } from '../types/email';

const EmailDetails: React.FC = () => {
  const { id } = useParams();
  const [email, setEmail] = useState<RawEmail | null>(null);

  useEffect(() => {
    if (id) {
      getEmailById(id).then(setEmail).catch(console.error);
    }
  }, [id]);

  if (!email) return <p>Loading email...</p>;

  return (
    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px' }}>
      <h2>{email.subject}</h2>
      <p><strong>From:</strong> {email.from}</p>
      <p><strong>To:</strong> {email.to}</p>
      <p><strong>Date:</strong> {email.date}</p>
      <hr />
      <pre>{email.text}</pre>
    </div>
  );
};

export default EmailDetails;
