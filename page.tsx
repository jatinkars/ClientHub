import { AppShell } from '@/components/shell';

const clients = [
  { name: 'Northstar Studio', email: 'hello@northstar.studio', company: 'Northstar', status: 'Active' },
  { name: 'Aster Consulting', email: 'team@aster.co', company: 'Aster', status: 'Active' },
  { name: 'Blue Finch', email: 'ops@bluefinch.com', company: 'Blue Finch', status: 'Archived' }
];

export default function ClientsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Clients</h1>
          <p className="mt-2 text-slate-600">Manage every account inside its workspace boundary.</p>
        </div>
        <div className="rounded-2xl border bg-white shadow-soft">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.email} className="border-b last:border-b-0">
                  <td className="px-6 py-4 font-medium">{client.name}</td>
                  <td className="px-6 py-4 text-slate-600">{client.email}</td>
                  <td className="px-6 py-4 text-slate-600">{client.company}</td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">{client.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
