import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Droplet,
  BadgeCheck,
  Loader2,
  AlertCircle,
  Filter,
  Send,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

function FindBlood() {
  const { user } = useAuth();

  const [bloodGroup, setBloodGroup] = useState('');
  const [location, setLocation] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [availableOnly, setAvailableOnly] = useState('true');
  const [includeCompatible, setIncludeCompatible] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [donors, setDonors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Contact modal state
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [contactMsg, setContactMsg] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactFeedback, setContactFeedback] = useState({ type: '', text: '' });

  const fetchDonors = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError('');
      try {
        const params = {
          page,
          limit: 9,
          includeCompatible: includeCompatible ? 'true' : 'false',
        };
        if (bloodGroup) params.bloodGroup = bloodGroup;
        if (location.trim()) params.location = location.trim();
        if (stateFilter.trim()) params.state = stateFilter.trim();
        if (pinCode.trim()) params.pinCode = pinCode.trim();
        if (availableOnly) params.available = availableOnly;

        const { data } = await api.get('/donors/search', { params });
        setDonors(data.donors || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        setDisclaimer(data.disclaimer || '');
      } catch (err) {
        setError(err.message || 'Unable to load donors. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [bloodGroup, location, stateFilter, pinCode, availableOnly, includeCompatible]
  );

  useEffect(() => {
    fetchDonors(1);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchDonors(1);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDonor) return;
    setContactSending(true);
    setContactFeedback({ type: '', text: '' });
    try {
      const { data } = await api.post(`/donors/${selectedDonor._id}/contact`, {
        message: contactMsg,
      });
      setContactFeedback({ type: 'success', text: data.message });
      setContactMsg('');
    } catch (err) {
      setContactFeedback({ type: 'error', text: err.message });
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#500732]">Find Blood</h1>
          <p className="mt-2 text-lg text-gray-600">
            Locate donors and save lives. Every drop counts.
          </p>
        </header>

        {/* Burgundy Gradient Search Card */}
        <section className="rounded-2xl bg-gradient-to-r from-[#500732] to-[#A8174E] p-6 sm:p-8 text-white shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h2 className="text-2xl font-bold">Search for Blood Donors</h2>
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-white/15 hover:bg-white/25 px-3.5 py-1.5 rounded-lg transition-colors self-start sm:self-auto"
            >
              <Filter className="w-4 h-4" />
              {showAdvanced ? 'Hide Filters' : 'More Filters'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="bloodGroup" className="block text-sm font-medium mb-1.5">
                  Blood Group
                </label>
                <select
                  id="bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white text-gray-900 border border-transparent focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  <option value="">All Blood Groups</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your city or area"
                  className="w-full p-3 rounded-xl bg-white text-gray-900 border border-transparent focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
            </div>

            {showAdvanced && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/15">
                <div>
                  <label htmlFor="stateFilter" className="block text-xs font-medium mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    id="stateFilter"
                    value={stateFilter}
                    onChange={(e) => setStateFilter(e.target.value)}
                    placeholder="e.g. Maharashtra"
                    className="w-full p-2.5 rounded-lg bg-white text-gray-900 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pinCode" className="block text-xs font-medium mb-1">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    id="pinCode"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="e.g. 400001"
                    className="w-full p-2.5 rounded-lg bg-white text-gray-900 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="availableOnly" className="block text-xs font-medium mb-1">
                    Availability
                  </label>
                  <select
                    id="availableOnly"
                    value={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-white text-gray-900 text-sm focus:outline-none"
                  >
                    <option value="true">Available Only</option>
                    <option value="">All Consented Donors</option>
                    <option value="false">Currently Unavailable</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCompatible}
                  onChange={(e) => setIncludeCompatible(e.target.checked)}
                  className="rounded text-[#500732] focus:ring-0"
                />
                Include clinically compatible donor blood groups
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-8 py-3 text-white font-semibold shadow-md hover:bg-black transition-colors disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Search
              </button>
            </div>
          </form>
        </section>

        {/* Results Section */}
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Matching Donors{' '}
              {!loading && (
                <span className="text-sm font-normal text-gray-500">
                  ({pagination.total} found)
                </span>
              )}
            </h2>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-red-700 mb-6">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
              <Loader2 className="w-8 h-8 animate-spin text-[#500732] mx-auto mb-3" />
              <p className="text-gray-600 text-sm">Searching donor registry...</p>
            </div>
          ) : donors.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
              <Droplet className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No matching donors found</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto mb-5">
                Try broadening your location search, enabling compatible blood groups, or creating
                a blood request so nearby donors are notified.
              </p>
              <Link
                to={user ? '/dashboard/receiver' : '/register/receiver'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl burgundy-gradient text-white text-sm font-semibold"
              >
                Create a Blood Request
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {donors.map((donor) => (
                  <div
                    key={donor._id}
                    className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-heading font-bold text-lg text-gray-900">
                              {donor.fullName}
                            </h3>
                            {donor.isVerified && (
                              <span title="Verified Donor">
                                <BadgeCheck className="w-5 h-5 text-emerald-600" />
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-[#8B1538]" />
                            {donor.city}
                            {donor.state ? `, ${donor.state}` : ''}
                          </p>
                        </div>

                        <span className="px-3 py-1.5 rounded-xl burgundy-gradient text-white font-heading font-bold text-base shadow-sm">
                          {donor.bloodGroup}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mb-5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            donor.isAvailable
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {donor.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                        {donor.isVerified && (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                            Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDonor(donor);
                        setContactFeedback({ type: '', text: '' });
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#500732] text-[#500732] font-semibold text-sm hover:bg-[#500732] hover:text-white transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Request / Contact
                    </button>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => fetchDonors(pagination.page - 1)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => fetchDonors(pagination.page + 1)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

          {disclaimer && (
            <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
              <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <p>{disclaimer}</p>
            </div>
          )}
        </section>

        {/* Why Donate Blood Section */}
        <section className="mt-14 bg-white rounded-2xl p-8 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-2xl font-bold text-[#500732]">Why Donate Blood?</h2>
          <p className="text-gray-600 leading-relaxed">
            Blood donation is a simple, safe act that saves lives every day. Your donation
            supports accident and trauma victims, surgical patients, mothers experiencing
            childbirth complications, and individuals undergoing cancer treatment or living with
            chronic blood disorders.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Every volunteer donor contributes to a resilient, compassionate healthcare system.
            Final medical eligibility is always assessed by qualified clinical staff prior to
            donation.
          </p>
        </section>
      </div>

      {/* Contact Donor Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                Contact {selectedDonor.fullName} ({selectedDonor.bloodGroup})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDonor(null)}
                className="p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {!user ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  To protect donor privacy, please sign in or register as a receiver to send a
                  direct blood request notification.
                </p>
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 rounded-xl burgundy-gradient text-white font-semibold text-sm"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register/receiver"
                    className="flex-1 text-center py-2.5 rounded-xl border border-gray-300 text-gray-800 font-semibold text-sm"
                  >
                    Register
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <p className="text-xs text-gray-500">
                  Send a notification to this donor in {selectedDonor.city}. Their direct phone
                  number remains private until they accept your request.
                </p>
                <textarea
                  rows={3}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Include hospital name, urgency, and when blood is needed..."
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
                />
                {contactFeedback.text && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      contactFeedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {contactFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
                    {contactFeedback.text}
                  </div>
                )}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedDonor(null)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="px-5 py-2 rounded-xl burgundy-gradient text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {contactSending ? 'Sending...' : 'Send Notification'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FindBlood;
