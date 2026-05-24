import InstituteSetup from './InstituteSetup';

const Dashboard = ({ user, onLogout }) => {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-8 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Welcome back, {user.name}</h2>
            <p className="mt-2 text-slate-600">Role: {user.role}</p>
          </div>
          <button onClick={onLogout} className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-800 hover:bg-slate-200">
            Logout
          </button>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-semibold">Quick actions</h3>
          <ul className="mt-4 space-y-3 text-slate-700">
            <li>• Add student</li>
            <li>• Add teacher</li>
            <li>• Collect fee</li>
            <li>• Generate report</li>
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-semibold">Current overview</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">Today&apos;s Admissions<br /><span className="text-2xl font-bold">12</span></div>
            <div className="rounded-2xl bg-slate-50 p-4">Pending Fees<br /><span className="text-2xl font-bold">$4,280</span></div>
            <div className="rounded-2xl bg-slate-50 p-4">Blocked Students<br /><span className="text-2xl font-bold">3</span></div>
            <div className="rounded-2xl bg-slate-50 p-4">Upcoming Batches<br /><span className="text-2xl font-bold">2</span></div>
          </div>
        </div>
      </section>

      {user.role === 'superadmin' && <InstituteSetup />}
    </div>
  );
};

export default Dashboard;
