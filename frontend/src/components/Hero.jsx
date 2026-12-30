import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, Droplet, ShieldCheck } from 'lucide-react';

function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-white">
      {/* Decorative Burgundy Organic Shape (Desktop Left) */}
      <div
        className="hidden md:block absolute left-0 top-0 h-full w-[50%] pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 800 900"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="heroBurgundy" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#500732" />
              <stop offset="55%" stopColor="#8B1538" />
              <stop offset="100%" stopColor="#A8174E" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L620,0 C720,210 530,430 650,650 C710,770 590,900 420,900 L0,900 Z"
            fill="url(#heroBurgundy)"
          />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left: Blood Donation Illustration */}
          <div className="flex justify-center items-center z-10">
            <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-br from-[#500732] to-[#A8174E] md:bg-none p-6 md:p-0 shadow-xl md:shadow-none">
              <svg
                viewBox="0 0 440 400"
                className="w-full h-auto drop-shadow-xl"
                role="img"
                aria-label="Blood donation illustration connecting donor and recipient"
              >
                {/* Soft backdrop circle */}
                <circle cx="220" cy="200" r="165" fill="rgba(255,255,255,0.14)" />
                <circle cx="220" cy="200" r="125" fill="rgba(255,255,255,0.94)" />

                {/* Blood bag */}
                <rect
                  x="170"
                  y="110"
                  width="100"
                  height="135"
                  rx="20"
                  fill="#FFFFFF"
                  stroke="#500732"
                  strokeWidth="6"
                />
                <path
                  d="M174 175 Q220 160 266 175 L266 225 Q266 241 250 241 L190 241 Q174 241 174 225 Z"
                  fill="#A8174E"
                />
                {/* Cross emblem */}
                <rect x="212" y="130" width="16" height="36" rx="4" fill="#8B1538" />
                <rect x="202" y="140" width="36" height="16" rx="4" fill="#8B1538" />

                {/* Tubing & Heartbeat */}
                <path
                  d="M220 245 C220 285, 145 280, 145 315"
                  fill="none"
                  stroke="#500732"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M135 200 L155 200 L165 182 L177 218 L188 200 L205 200"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Floating blood drop */}
                <path
                  d="M312 128 C312 128 338 158 338 176 C338 190 326 202 312 202 C298 202 286 190 286 176 C286 158 312 128 312 128 Z"
                  fill="#A8174E"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                />
                <circle cx="304" cy="176" r="5" fill="rgba(255,255,255,0.65)" />
              </svg>

              {/* Floating info pill */}
              <div className="mt-4 md:mt-0 md:absolute md:-bottom-4 md:left-6 bg-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 border border-gray-100">
                <span className="w-9 h-9 rounded-lg bg-[#500732]/10 flex items-center justify-center text-[#500732]">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-900">1 Donation = Up to 3 Lives</p>
                  <p className="text-[11px] text-gray-500">Verified network of donors & banks</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Heading, Copy & CTAs */}
          <div className="text-center md:text-right z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#500732]/10 text-[#500732] text-xs font-semibold uppercase tracking-wider mb-5">
              <Droplet className="w-3.5 h-3.5 fill-[#A8174E] text-[#A8174E]" />
              Every Drop Counts
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold text-gray-900 mb-6 leading-tight">
              Save Life Donate Blood
            </h1>

            <p className="text-gray-600 mb-9 max-w-xl md:ml-auto text-base sm:text-lg leading-relaxed">
              A single voluntary blood donation can help accident victims, surgical patients,
              and individuals managing chronic conditions. Connect directly with willing donors,
              hospitals, and verified blood banks in your city when every minute matters.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-end gap-4">
              <Link
                to="/findblood"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-xl hover:bg-[#500732] transition-colors duration-200 text-base font-semibold shadow-md"
              >
                Get Blood Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register/donor"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-[#500732] text-[#500732] rounded-xl hover:bg-[#500732] hover:text-white transition-colors duration-200 text-base font-semibold"
              >
                <HeartHandshake className="w-4 h-4" />
                Become a Donor
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
