import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export function FaqsPage() {
  const faqs = [
    {
      q: 'Who can register as a blood donor?',
      a: 'Adults aged 18 and above who wish to volunteer can register. Final medical eligibility is always determined by qualified healthcare professionals at the donation center prior to donation.',
    },
    {
      q: 'Is my medical or contact information shown publicly?',
      a: 'No. Public search results only display your consented display name, blood group, city, availability, and verification badge. Private medical details and phone numbers are never exposed publicly.',
    },
    {
      q: 'Does platform compatibility matching replace hospital crossmatching?',
      a: 'No. Compatibility shown on the platform is strictly for initial donor coordination. Hospitals and blood banks always perform formal ABO/Rh typing and crossmatching before any transfusion.',
    },
    {
      q: 'How are organizations verified?',
      a: 'Hospitals, blood banks, and NGOs submit registration documents during sign-up. Every organization starts as pending and must be reviewed and verified by a platform administrator.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="rounded-2xl px-8 py-8 text-white burgundy-gradient shadow-lg mb-8">
          <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
          <p className="mt-1 text-pink-100">Answers about donor safety, privacy, and requests.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((item) => (
            <div key={item.q} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-heading font-semibold text-lg text-[#500732] mb-2">{item.q}</h2>
              <p className="text-gray-600 text-sm leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F8FA] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-[#500732] mb-2">Contact Us</h1>
        <p className="text-gray-600 text-sm mb-6">
          Have questions about blood drives, organization verification, or platform support? Send us
          a message.
        </p>

        {sent ? (
          <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-5 h-5" />
            Thank you for reaching out. Our coordination team will respond shortly.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="space-y-4"
          >
            <input
              type="text"
              required
              placeholder="Your Name"
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
            />
            <textarea
              rows={4}
              required
              placeholder="How can we help?"
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A8174E]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl burgundy-gradient text-white font-semibold text-sm"
            >
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-gray-100 space-y-4">
        <h1 className="text-3xl font-bold text-[#500732]">Terms & Conditions</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          BloodDonor Platform is a voluntary coordination service connecting blood donors,
          recipients, and healthcare organizations. We do not provide medical advice, clinical
          eligibility determinations, or blood testing services. All donations and transfusions
          must be conducted through licensed hospitals or blood banks.
        </p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-gray-100 space-y-4">
        <h1 className="text-3xl font-bold text-[#500732]">Privacy Policy</h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          We collect only the information necessary to coordinate voluntary blood donations.
          Optional medical eligibility notes are stored privately and are never displayed in public
          donor search results. Donors control their availability and sharing consent from their
          dashboard at any time.
        </p>
      </div>
    </div>
  );
}
