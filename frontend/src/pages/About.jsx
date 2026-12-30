import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Globe2 } from 'lucide-react';

function About() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Burgundy Gradient Header */}
        <header className="mb-8">
          <div className="rounded-2xl px-8 py-10 text-white bg-gradient-to-r from-[#500732] to-[#A8174E] shadow-lg">
            <h1 className="text-3xl sm:text-4xl font-bold">About Us</h1>
            <p className="mt-2 text-pink-100 max-w-2xl">
              Connecting voluntary blood donors, patients, and verified healthcare organizations
              with speed, dignity, and clinical responsibility.
            </p>
          </div>
        </header>

        {/* Spacious White Content Card */}
        <section className="space-y-8 bg-white text-gray-900 p-8 sm:p-12 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-gray-100">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <HeartHandshake className="w-6 h-6 text-[#A8174E]" />
              <h2 className="text-2xl font-bold text-[#500732]">Who We Are</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              BloodDonor is a community-driven digital platform built to make voluntary blood
              donation coordination faster, clearer, and more reliable. Inspired by grassroots
              campus and civic blood drives, we unite individual donors, recipients, hospitals,
              and blood banks in one accessible network.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <ShieldCheck className="w-6 h-6 text-[#A8174E]" />
              <h2 className="text-2xl font-bold text-[#500732]">Our Mission</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Our mission is to eliminate delays in finding compatible blood donors during
              emergencies while safeguarding donor privacy and medical integrity. We provide
              transparent discovery tools and structured request workflows, while ensuring that
              all donor eligibility assessments, blood typing, and crossmatching are performed
              exclusively by qualified healthcare professionals.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <Globe2 className="w-6 h-6 text-[#A8174E]" />
              <h2 className="text-2xl font-bold text-[#500732]">Our Vision</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              We envision a world where no patient faces a preventable blood shortage—where every
              city has an active, verified network of voluntary donors and responsive blood banks
              ready to step forward when lives depend on it.
            </p>
          </div>

          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-4">
            <Link
              to="/findblood"
              className="px-6 py-3 rounded-xl burgundy-gradient text-white font-semibold text-sm shadow-sm hover:opacity-95"
            >
              Find Blood Donors
            </Link>
            <Link
              to="/register/donor"
              className="px-6 py-3 rounded-xl border border-[#500732] text-[#500732] font-semibold text-sm hover:bg-[#500732] hover:text-white transition-colors"
            >
              Register as a Donor
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
