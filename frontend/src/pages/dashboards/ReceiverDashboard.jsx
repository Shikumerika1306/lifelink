import React, { useEffect, useState, useCallback } from 'react';
import { Loader2, MapPin, Users, Clock } from 'lucide-react';
import api from '../../services/api';
import BloodRequestForm from '../../components/BloodRequestForm';
import NotificationsPanel from '../../components/NotificationsPanel';

function ReceiverDashboard() {
  const [receiver, setReceiver] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const { data } = await api.get('/receivers/me');
      setReceiver(data.receiver);
      setRequests(data.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStatus = async (id, status) => {
    await api.patch(`/requests/${id}/status`, { status });
    loadData();
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#500732]" />
      </div>
    );
  }

  const activeRequests = requests.filter(
    (r) => !['Fulfilled', 'Cancelled'].includes(r.status)
  );
  const historyRequests = requests.filter((r) =>
    ['Fulfilled', 'Cancelled'].includes(r.status)
  );

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="rounded-2xl p-6 sm:p-8 text-white burgundy-gradient shadow-lg">
          <span className="text-xs uppercase tracking-widest text-pink-200 font-semibold">
            Receiver Dashboard
          </span>
          <h1 className="text-3xl font-bold mt-1">{receiver?.fullName}</h1>
          <p className="text-sm text-pink-100 flex items-center gap-1.5 mt-1">
            <MapPin className="w-4 h-4" />
            {receiver?.city}
            {receiver?.state ? `, ${receiver.state}` : ''}
          </p>
        </div>

        <BloodRequestForm onCreated={loadData} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Active Requests */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#A8174E]" />
                Active Blood Requests ({activeRequests.length})
              </h2>

              {activeRequests.length === 0 ? (
                <p className="text-sm text-gray-500">
                  You have no active blood requests. Use the form above to submit one.
                </p>
              ) : (
                <div className="space-y-4">
                  {activeRequests.map((req) => (
                    <div
                      key={req._id}
                      className="p-4 rounded-xl border border-gray-100 bg-[#F8F8FA] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg burgundy-gradient text-white text-xs font-bold">
                            {req.bloodGroup}
                          </span>
                          <span className="font-semibold text-sm text-gray-900">
                            {req.hospitalName} ({req.city})
                          </span>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                          {req.status}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600">
                        {req.unitsRequired} unit(s) • Priority: {req.priority} • Needed by{' '}
                        {new Date(req.requiredDate).toLocaleDateString()}
                      </p>

                      {req.matchedDonors?.length > 0 && (
                        <div className="pt-2 border-t border-gray-200/70">
                          <p className="text-xs font-semibold text-gray-700 mb-1.5">
                            Matched Compatible Donors ({req.matchedDonors.length}):
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {req.matchedDonors.map((m, idx) => (
                              <span
                                key={idx}
                                className="text-xs px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-700"
                              >
                                {m.donor?.fullName || 'Donor'} ({m.donor?.bloodGroup}) —{' '}
                                <strong className="capitalize">{m.status}</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updateStatus(req._id, 'Fulfilled')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                        >
                          Mark Fulfilled
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(req._id, 'Cancelled')}
                          className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Request History */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#A8174E]" />
                Request History
              </h2>
              {historyRequests.length === 0 ? (
                <p className="text-sm text-gray-500">No completed or cancelled requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {historyRequests.map((req) => (
                    <div
                      key={req._id}
                      className="p-3.5 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {req.bloodGroup} — {req.hospitalName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {req.city} • {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          req.status === 'Fulfilled'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {req.status}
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

export default ReceiverDashboard;
