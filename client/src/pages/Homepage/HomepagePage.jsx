import React from 'react';
import HeroSection from './HeroSection';
import TravelSavings from './TravelSavings';
import LocalSavings from './LocalSavings';
import RedeemableCertificates from './RedeemableCertificates';
import RollUpSection from './RollUpSection';
import FinalCTA from './FinalCTA';

export default function HomepagePage() {
  return (
    <>
      <HeroSection />
      <TravelSavings />
      <LocalSavings />
      <RedeemableCertificates />
      <RollUpSection />
      <FinalCTA />
    </>
  );
}
