import React from 'react';
import FindDonorSection from '../components/FindDonorSection';

function FindBlood() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] pb-12">
      <FindDonorSection
        title="Find Blood"
        subtitle="Locate donors and save lives. Every drop counts."
        limit={9}
      />

      {/* Why Donate Blood Section */}
      <section className="mt-4 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 space-y-4">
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
        </div>
      </section>
    </div>
  );
}

export default FindBlood;
