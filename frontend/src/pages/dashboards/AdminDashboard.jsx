import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Droplet,
  Building2,
  ClipboardList,
  Check,
  X,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    try {
      const [statsRes, orgsRes, usersRes, reqsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/organizations'),
        api.get('/admin/users'),
        api.get('/admin/requests'),
      ]);
      setStats(statsRes.data.stats);
      setOrganizations(orgsRes.data.organizations || []);
      setUsers(usersRes.data.users || []);
      setRequests(reqsRes.data.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const verifyOrg = async (id, status) => {
    await api.patch(`/admin/organizations/${id}/verify`, { status });
    loadAdminData();
  };

  const toggleUserStatus = async (id, currentActive) => {
    await api.patch(`/admin/users/${id}/status`, { isActive: !currentActive });
    loadAdminData();
  };

  const updateRequestStatus = async (id, status) => {
    await api.patch(`/admin/requests/${id}`, { status });
    loadAdminData();
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#500732]" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users },
    { label: 'Total Donors', value: stats?.totalDonors || 0, icon: Droplet },
    { label: 'Total Receivers', value: stats?.totalReceivers || 0, icon: Users },
    { label: 'Organizations', value: stats?.totalOrganizations || 0, icon: Building2 },
    { label: 'Pending Verifications', value: stats?.pendingOrganizations || 0, icon: ShieldCheck },
    { label: 'Blood Requests', value: stats?.totalRequests || 0, icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="rounded-2xl p-6 sm:p-8 text-white burgundy-gradient shadow-lg">
          <span className="text-xs uppercase tracking-widest text-pink-200 font-semibold">
            Administrator Console
          </span>
          <h1 className="text-3xl font-bold mt-1">Platform Overview & Moderation</h1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
              >
                <Icon className="w-5 h-5 text-[#A8174E] mb-2" />
                <p className="text-2xl font-heading font-bold text-gray-900">{c.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
              </div>
            );
          })}
        </div>

        {/* Organization Verifications */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-heading font-bold text-xl text-gray-900 mb-4">
            Organization Verifications
          </h2>
          <div className="space-y-3">
            {organizations.map((org) => (
              <div
                key={org._id}
                className="p-4 rounded-xl border border-gray-100 bg-[#F8F8FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-gray-900">
                    {org.organizationName}{' '}
                    <span className="text-xs font-normal text-gray-500">
                      ({org.organizationType})
                    </span>
                  </p>
                  <p className="text-xs text-gray-500">
                    Head: {org.headOfOrganization} • {org.city} • {org.email}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                      org.verificationStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : org.verificationStatus === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {org.verificationStatus}
                  </span>

                  {org.verificationStatus !== 'verified' && (
                    <button
                      type="button"
                      onClick={() => verifyOrg(org._id, 'verified')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Verify
                    </button>
                  )}
                  {org.verificationStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => verifyOrg(org._id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-100 inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Blood Request Moderation & User Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-heading font-bold text-xl text-gray-900 mb-4">
              Blood Request Moderation
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="p-3.5 rounded-xl border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {req.bloodGroup} • {req.hospitalName} ({req.city})
                    </p>
                    <p className="text-xs text-gray-500">
                      By: {req.requester?.name || 'User'} • Priority: {req.priority}
                    </p>
                  </div>
                  <select
                    value={req.status}
                    onChange={(e) => updateRequestStatus(req._id, e.target.value)}
                    className="p-2 rounded-lg border border-gray-200 text-xs bg-white"
                  >
                    {['Pending', 'Searching', 'Donor contacted', 'Fulfilled', 'Cancelled'].map(
                      (st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-heading font-bold text-xl text-gray-900 mb-4">User Management</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="p-3.5 rounded-xl border border-gray-100 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-500">
                      {u.email} • <span className="capitalize">{u.role}</span>
                    </p>
                  </div>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u._id, u.isActive)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
