import { useEffect, useState } from 'react';
import { request } from '../services/api';

const InstituteSetup = () => {
  const [institutes, setInstitutes] = useState([]);
  const [form, setForm] = useState({
    name: '',
    code: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
    academicYear: '',
    logoUrl: '',
  });
  const [error, setError] = useState('');

  const loadInstitutes = async () => {
    try {
      const data = await request('institutes');
      setInstitutes(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadInstitutes();
  }, []);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const institute = await request('institutes', { method: 'POST', body: form });
      setInstitutes((prev) => [institute, ...prev]);
      setForm({ name: '', code: '', address: '', contactEmail: '', contactPhone: '', academicYear: '', logoUrl: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="rounded-3xl bg-white p-8 shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Institute setup</h3>
          <p className="mt-1 text-sm text-slate-600">Create and manage institutes across the platform.</p>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
        {['name', 'code', 'address', 'contactEmail', 'contactPhone', 'academicYear', 'logoUrl'].map((key) => (
          <label key={key} className="block">
            <span className="text-sm font-medium text-slate-700">{key === 'contactEmail' ? 'Email' : key === 'contactPhone' ? 'Phone' : key === 'logoUrl' ? 'Logo URL' : key.charAt(0).toUpperCase() + key.slice(1)}</span>
            <input
              value={form[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-sky-500 focus:outline-none"
              type={key === 'contactEmail' ? 'email' : 'text'}
              required={key === 'name' || key === 'code'}
            />
          </label>
        ))}
        <button type="submit" className="sm:col-span-2 rounded-2xl bg-sky-600 px-6 py-3 text-white hover:bg-sky-700">
          Create Institute
        </button>
      </form>

      <div className="mt-8 space-y-4">
        <h4 className="text-lg font-semibold">Institutes</h4>
        {institutes.length === 0 ? (
          <p className="text-slate-600">No institutes yet.</p>
        ) : (
          <div className="space-y-3">
            {institutes.map((item) => (
              <div key={item._id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-600">{item.code} · {item.academicYear || 'No academic year'}</p>
                  </div>
                  <p className="text-sm text-slate-500">{item.contactEmail || 'No contact email'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default InstituteSetup;
