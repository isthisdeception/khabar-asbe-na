import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import { HomePage } from '../pages/HomePage';
import { FoodMenuPage } from '../pages/FoodMenuPage';
import { FoodDetailPage } from '../pages/FoodDetailPage';
import { AnythingPage } from '../pages/AnythingPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { TrackOrderPage } from '../pages/TrackOrderPage';
import { OrdersPage } from '../pages/OrdersPage';
import { RecipesPage } from '../pages/RecipesPage';
import { RecipeDetailPage } from '../pages/RecipeDetailPage';
import { BlogPage } from '../pages/BlogPage';
import { BlogDetailPage } from '../pages/BlogDetailPage';
import { AboutPage } from '../pages/AboutPage';
import { FaqPage } from '../pages/FaqPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { TermsPage } from '../pages/TermsPage';
import { PhotoCreditsPage } from '../pages/PhotoCreditsPage';
import { ContactPage } from '../pages/ContactPage';
import { SponsorPage } from '../pages/SponsorPage';
import { LeaderboardPage } from '../pages/LeaderboardPage';
import { TransparencyPage } from '../pages/TransparencyPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="food" element={<FoodMenuPage />} />
          <Route path="food/:slug" element={<FoodDetailPage />} />
          <Route path="anything" element={<AnythingPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="track/:orderCode" element={<TrackOrderPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="recipes" element={<RecipesPage />} />
          <Route path="recipes/:slug" element={<RecipeDetailPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogDetailPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="photo-credits" element={<PhotoCreditsPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="sponsor" element={<SponsorPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="transparency" element={<TransparencyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
