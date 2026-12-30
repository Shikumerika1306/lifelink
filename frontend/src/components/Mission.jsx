import React, { useState } from 'react';
import { Users, Building2, HeartPulse } from 'lucide-react';

const COLLABORATORS = [
  {
    name: 'NCC',
    fullName: 'National Cadet Corps',
    description:
      'Mobilizing youth cadets across campuses to organize disciplined, high-impact voluntary blood donation camps and awareness drives.',
    icon: Users,
  },
  {
    name: 'NSS',
    fullName: 'National Service Scheme',
    description:
      'Partnering with student volunteers nationwide to maintain active donor registries and support emergency hospital blood requests.',
    icon: HeartPulse,
  },
  {
    name: 'YMCA',
    fullName: 'Young Men’s Christian Association',
    description:
      'Hosting community health workshops, blood drives, and neighborhood outreach programs connecting local donors with families in need.',
    icon: Building2,
  },
];

function Mission() {
  const [selected, setSelected] = useState(1);

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Mission Card */}
      <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-gray-100 mb-20">
        <div className="max-w-4xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#A8174E]">
            Purpose & Impact
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-6">
            Our Mission
          </h2>
          <p className="text-gray-600 leading-relaxed text-base sm:text-lg mb-4">
            Our mission is to bridge the critical gap between voluntary blood donors, patients in
            urgent need, and healthcare organizations through a fast, transparent, and
            privacy-respecting platform.
          </p>
          <p className="text-gray-600 leading-relaxed text-base sm:text-lg">
            By enabling real-time donor discovery by blood group and location, structured blood
            requests, and verified hospital and blood bank participation, we help communities
            respond faster while leaving all medical screening and crossmatching to qualified
            healthcare professionals.
          </p>
        </div>
      </div>

      {/* Collaborators Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#A8174E]">
              Community Partners
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-1">
              Our Collaborators
            </h2>
          </div>
          <p className="text-sm text-gray-500 max-w-md">
            Select a partner below to see how we work together to expand voluntary blood donation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {COLLABORATORS.map((item, index) => {
            const Icon = item.icon;
            const isSelected = selected === index;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setSelected(index)}
                className={`text-left rounded-2xl p-8 flex flex-col justify-between min-h-[220px] transition-all duration-300 border ${
                  isSelected
                    ? 'bg-white border-[#8B1538] shadow-[0_10px_30px_rgba(80,7,50,0.16)] -translate-y-1'
                    : 'bg-gray-50 border-gray-200 shadow-sm hover:bg-white hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-4">
                  <span
                    className={`text-3xl font-heading font-bold ${
                      isSelected ? 'text-[#500732]' : 'text-gray-400'
                    }`}
                  >
                    {item.name}
                  </span>
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#500732] text-white'
                        : 'bg-gray-200/70 text-gray-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold mb-1.5 ${
                      isSelected ? 'text-[#A8174E]' : 'text-gray-500'
                    }`}
                  >
                    {item.fullName}
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center items-center space-x-2.5 mt-8">
          {COLLABORATORS.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Select ${item.name}`}
              className={`h-2.5 rounded-full transition-all duration-200 ${
                selected === index ? 'w-8 bg-[#500732]' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Mission;
