import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Droplet, MapPin, Users, MessageSquareHeart, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Visit Find Blood',
    description: 'Open our Find Blood search portal from the navigation bar or homepage.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Select Blood Group',
    description: 'Choose the required ABO & Rh blood group (and optional compatible groups).',
    icon: Droplet,
  },
  {
    step: '03',
    title: 'Enter Location',
    description: 'Specify your city, state, or PIN code to prioritize nearby donors.',
    icon: MapPin,
  },
  {
    step: '04',
    title: 'Find Matching Donors',
    description: 'Review available, consented donors and verified status indicators.',
    icon: Users,
  },
  {
    step: '05',
    title: 'Contact Through Platform',
    description: 'Send a secure request notification to coordinate directly with the donor.',
    icon: MessageSquareHeart,
  },
];

function HowToGetBlood() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-gray-100">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#A8174E]">
            Simple 5-Step Process
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-4">
            How to Get Blood
          </h2>
          <p className="text-gray-600">
            Designed for speed and clarity during emergencies—locate compatible donors in five
            straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl bg-[#F8F8FA] p-6 border border-gray-100 hover:border-[#A8174E]/40 hover:bg-white hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-11 h-11 rounded-xl burgundy-gradient text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-heading font-bold text-2xl text-[#500732]/20">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-heading font-semibold text-base text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/findblood"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl burgundy-gradient text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
          >
            Start Searching Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HowToGetBlood;
