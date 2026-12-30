import React from 'react';
import Hero from '../components/Hero';
import Mission from '../components/Mission';
import HowToGetBlood from '../components/HowToGetBlood';

function Main() {
  return (
    <div className="bg-[#F8F8FA]">
      <Hero />
      <Mission />
      <HowToGetBlood />
    </div>
  );
}

export default Main;
