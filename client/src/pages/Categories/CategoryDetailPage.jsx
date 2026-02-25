import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { AutomativeMarine } from './components/AutomativeMarine';
import { B2BMembers } from './components/B2BMember';
import { BeautyBarber } from './components/BeautyBarber';
import { Construction } from './components/Construction';
import { Electronicsoffice } from './components/Electronicsoffice';
import { FashionClothing } from './components/Recreational';
import { FoodBeverage } from './components/FoodBeverage';
import { HealthFitness } from './components/HealthFitness';
import { HomeGarden } from './components/HomeGarden';
import { KidsFashion } from './components/KidsFashion';
import { Retail } from './components/Retail';

const categoryComponents = {
  'automotive-marine': AutomativeMarine,
  'b2b': B2BMembers,
  'beauty': BeautyBarber,
  'construction': Construction,
  'electronics': Electronicsoffice,
  'fashion': FashionClothing,
  'food': FoodBeverage,
  'health': HealthFitness,
  'home': HomeGarden,
  'kids': KidsFashion,
  'retail': Retail,
};

export default function CategoryDetailPage() {
  const { category } = useParams();
  const CategoryComponent = categoryComponents[category];

  if (!CategoryComponent) {
    return <Navigate to="/categories" replace />;
  }

  return <CategoryComponent />;
}
