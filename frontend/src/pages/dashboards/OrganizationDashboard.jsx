import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  BadgeCheck,
  Clock,
  CalendarPlus,
  Trash2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import BloodRequestForm from '../../components/BloodRequestForm';
import NotificationsPanel from '../../components/NotificationsPanel';

function OrganizationDashboard() {
  const [organization, setOrganization] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    location: '',
    description: '',
  });

  const loadData = useCallback(async () => {
    try {
      const { data } = await api.get('/organizations/me');
      setOrganization(data.organization);
      setRequests(data.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddEvent = async (e) => {
    e.preventDefault();
    await api.post('/organizations/me/events', eventForm);
    setEventForm({ title: '', date: '', location: '', description: '' });
    loadData();
  };

  const handleDeleteEvent = async (eventId) => {
    await api.delete(`/organizations/me/events/${eventId}`);
    loadData();
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#500732]" />
      </div>
    );
  }

  const statusBadge = {
    verified: {
      label: 'Verified Organization',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Icon: BadgeCheck,
    },
    pending: {
      label: 'Pending Admin Verification',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      Icon: Clock,
    },
    rejected: {
      label: 'Verification Rejected',
      cls: 'bg-red-50 text-red-700 border-red-200',
      Icon: AlertTriangle,
    },
  }[organization?.verificationStatus || 'pending'];

  const StatusIcon = statusBadge.Icon;

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="rounded-2xl p-6 sm:p-8 text-white burgundy-gradient shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-pink-200 font-semibold">
              Organization Dashboard • {organization?.organizationType}
            </span>
            <h1 className="text-3xl font-bold mt-1">{organization?.organizationName}</h1>
            <p className="text-sm text-pink-100 mt-1">
              Head: {organization?.headOfOrganization} • {organization?.city}
            </p>
          </div>

          <div
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 ${statusBadge.cls}`}
          >
            <StatusIcon className="w-4 h-4" />
            {statusBadge.label}
          </div>
        </div>

        <BloodRequestForm onCreated={loadData} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Donation Events */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
                <CalendarPlus className="w-5 h-5 text-[#A8174E]" />
                Manage Donation Events
              </h2>

              <form
                onSubmit={handleAddEvent}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F8F8FA] border border-gray-200 mb-5"
              >
                <input
                  type="text"
                  required
                  placeholder="Event Title (e.g. Campus Blood Drive)"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                />
                <input
                  type="date"
                  required
                  value={eventForm.date}
                  onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Venue / Location"
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                  className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-lg burgundy-gradient text-white text-sm font-semibold"
                >
                  Publish Event
                </button>
              </form>

              {organization?.events?.length === 0 ? (
                <p className="text-sm text-gray-500">No donation events scheduled yet.</p>
              ) : (
                <div className="space-y-3">
                  {organization?.events?.map((ev) => (
                    <div
                      key={ev._id}
                      className="p-4 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{ev.title}</p>
                        <p className="text-xs text-gray-500">
                          {ev.location} • {new Date(ev.date).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="p-2 text-gray-400 hover:text-red-600"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* City / Organization Requests */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#A8174E]" />
                Blood Requests in {organization?.city}
              </h2>
              {requests.length === 0 ? (
                <p className="text-sm text-gray-500">No blood requests in your city yet.</p>
              ) : (
                <div className="space-y-3">
                  {requests.map((r) => (
                    <div
                      key={r._id}
                      className="p-4 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {r.bloodGroup} ({r.unitsRequired} units) — {r.hospitalName}
                        </p>
                        <p className="text-xs text-gray-500">
                          Priority: {r.priority} • Contact: {r.contactPerson}
                        </p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div>
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrganizationDashboard;
