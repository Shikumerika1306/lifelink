import React, { useEffect, useState, useCallback } from 'react';
import {
  Droplet,
  MapPin,
  Calendar,
  Check,
  X,
  Plus,
  Loader2,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import api from '../../services/api';
import NotificationsPanel from '../../components/NotificationsPanel';

function DonorDashboard() {
  const [data, setData] = useState({ donor: null, history: [], incomingRequests: [] });
  const [loading, setLoading] = useState(true);
  const [showAddHistory, setShowAddHistory] = useState(false);
  const [historyForm, setHistoryForm] = useState({
    donationDate: '',
    hospitalOrCenter: '',
    city: '',
    units: 1,
  });

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/donors/me');
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const toggleAvailability = async () => {
    if (!data.donor) return;
    const res = await api.patch('/donors/me', {
      isAvailable: !data.donor.isAvailable,
    });
    setData((prev) => ({ ...prev, donor: res.data.donor }));
  };

  const respondToRequest = async (requestId, response) => {
    await api.patch(`/donors/requests/${requestId}/respond`, { response });
    loadDashboard();
  };

  const handleAddHistory = async (e) => {
    e.preventDefault();
    await api.post('/donors/me/history', historyForm);
    setHistoryForm({ donationDate: '', hospitalOrCenter: '', city: '', units: 1 });
    setShowAddHistory(false);
    loadDashboard();
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#500732]" />
      </div>
    );
  }

  const { donor, history, incomingRequests } = data;

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Card */}
        <div className="rounded-2xl p-6 sm:p-8 text-white burgundy-gradient shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-pink-200 font-semibold">
              Donor Dashboard
            </span>
            <h1 className="text-3xl font-bold mt-1">{donor?.fullName}</h1>
            <p className="text-sm text-pink-100 flex items-center gap-2 mt-1">
              <MapPin className="w-4 h-4" />
              {donor?.city}
              {donor?.state ? `, ${donor.state}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl px-5 py-3 text-center">
              <span className="text-xs text-pink-100 block">Blood Group</span>
              <span className="text-2xl font-heading font-bold">{donor?.bloodGroup}</span>
            </div>

            <button
              type="button"
              onClick={toggleAvailability}
              className="bg-white text-gray-900 rounded-xl px-4 py-3 font-semibold text-sm flex items-center gap-2 shadow-sm hover:bg-pink-50 transition-colors"
            >
              {donor?.isAvailable ? (
                <>
                  <ToggleRight className="w-5 h-5 text-emerald-600" />
                  Available to Donate
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-gray-400" />
                  Currently Unavailable
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Incoming Requests & History */}
          <div className="lg:col-span-2 space-y-8">
            {/* Incoming Requests */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Droplet className="w-5 h-5 text-[#A8174E]" />
                Incoming Blood Requests
              </h2>

              {incomingRequests.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No incoming blood requests matched to your profile yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {incomingRequests.map((req) => {
                    const myMatch = req.matchedDonors?.find(
                      (m) => m.donor?.toString() === donor?._id?.toString()
                    );
                    const myStatus = myMatch?.status || 'pending';

                    return (
                      <div
                        key={req._id}
                        className="p-4 rounded-xl border border-gray-100 bg-[#F8F8FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-lg burgundy-gradient text-white text-xs font-bold">
                              {req.bloodGroup}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              {req.priority}
                            </span>
                            <span className="text-xs text-gray-500">
                              {req.unitsRequired} unit(s)
                            </span>
                          </div>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {req.hospitalName} — {req.city}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Contact: {req.contactPerson} ({req.phone})
                          </p>
                        </div>

                        {myStatus === 'pending' ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => respondToRequest(req._id, 'accepted')}
                              className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => respondToRequest(req._id, 'rejected')}
                              className="px-3.5 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-100 inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              Decline
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${
                              myStatus === 'accepted'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            {myStatus}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Donation History */}
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-bold text-xl text-gray-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#A8174E]" />
                  Donation History
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddHistory((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#500732]/10 text-[#500732] text-xs font-semibold hover:bg-[#500732]/20"
                >
                  <Plus className="w-4 h-4" />
                  Log Donation
                </button>
              </div>

              {showAddHistory && (
                <form
                  onSubmit={handleAddHistory}
                  className="mb-5 p-4 rounded-xl bg-[#F8F8FA] border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    type="date"
                    required
                    value={historyForm.donationDate}
                    onChange={(e) =>
                      setHistoryForm({ ...historyForm, donationDate: e.target.value })
                    }
                    className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Hospital / Blood Bank"
                    value={historyForm.hospitalOrCenter}
                    onChange={(e) =>
                      setHistoryForm({ ...historyForm, hospitalOrCenter: e.target.value })
                    }
                    className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={historyForm.city}
                    onChange={(e) => setHistoryForm({ ...historyForm, city: e.target.value })}
                    className="p-2.5 rounded-lg border border-gray-200 text-sm bg-white"
                  />
                  <button
                    type="submit"
                    className="py-2.5 rounded-lg burgundy-gradient text-white text-sm font-semibold"
                  >
                    Save Record
                  </button>
                </form>
              )}

              {history.length === 0 ? (
                <p className="text-sm text-gray-500">No donation records logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div
                      key={item._id}
                      className="p-4 rounded-xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-sm text-gray-900">
                          {item.hospitalOrCenter}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.city} • {new Date(item.donationDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        {item.units} unit(s)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Notifications */}
          <div>
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DonorDashboard;
