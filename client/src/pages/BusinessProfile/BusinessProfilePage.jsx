import React from 'react';
import { useParams } from 'react-router-dom';
import BusinessProfileContent from './BusinessProfileContent';

export default function BusinessProfilePage() {
  const { id } = useParams();
  return <BusinessProfileContent businessId={id} />;
}
