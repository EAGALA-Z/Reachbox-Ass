import axios from 'axios';
import { RawEmail } from '../types/email';

const API_BASE = 'http://localhost:5000'; // replace with your backend URL

export async function getEmails(): Promise<RawEmail[]> {
  const res = await axios.get(`${API_BASE}/emails`);
  return res.data;
}

export async function getEmailById(id: string): Promise<RawEmail> {
  const res = await axios.get(`${API_BASE}/emails/${id}`);
  return res.data;
}
