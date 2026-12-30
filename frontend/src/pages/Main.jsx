import React from 'react';
import Hero from '../components/Hero';
import FindDonorSection from '../components/FindDonorSection';
import Mission from '../components/Mission';
import HowToGetBlood from '../components/HowToGetBlood';

function Main() {
  return (
    <div className="bg-[#F8F8FA]">
      <Hero />
      <FindDonorSection
        title="Find Donor"
        subtitle="Search available blood donors by blood group and location."
        limit={6}
      />
      <Mission />
      <HowToGetBlood />
    </div>
  );
}

export default Main;
