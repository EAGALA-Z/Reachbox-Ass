import React, { useEffect, useState } from 'react';
import EmailCard from '../components/EmailCard';
import { getEmails } from '../services/emailService';
import {RawEmail} from '../types/email';

const EmailList: React.FC = () => {
  const [emails, setEmails] = useState<RawEmail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEmails().then(res => {
      setEmails(res);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading emails...</p>;
  if (!emails.length) return <p>No emails found.</p>;

  return (
    <div>
      <h2>All Emails</h2>
      {emails.map(email => (
        <EmailCard key={email.id} email={email} />
      ))}
    </div>
  );
};

export default EmailList;
