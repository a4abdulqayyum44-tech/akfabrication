import { useState, type FormEvent } from 'react';
import { api, errorText, fieldErrors } from '../api';
import { notify } from './toast';
import { ErrorText } from './ui';

export default function Account() {
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    try {
      await api('/auth/password', 'PUT', Object.fromEntries(new FormData(form)));
      form.reset();
      notify('success', 'Password changed successfully');
    } catch (e) {
      const text = fieldErrors(e).newPassword ?? errorText(e);
      setError(text);
      notify('error', text);
    }
  }
  return (
    <form onSubmit={submit} className="grid max-w-sm gap-5">
      <h1 className="text-3xl font-semibold">Change password</h1>
      <label className="grid gap-1.5 font-medium">Current password<input className="field" name="currentPassword" type="password" required autoComplete="current-password" /></label>
      <label className="grid gap-1.5 font-medium">New password<input className="field" name="newPassword" type="password" required minLength={10} autoComplete="new-password" /><span className="text-sm font-normal text-muted">At least 10 characters. Other devices will be signed out.</span></label>
      <ErrorText>{error}</ErrorText>
      <button className="btn btn-primary justify-self-start">Change password</button>
    </form>
  );
}
