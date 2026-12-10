import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { VynqroLogoMark } from '../Layout/Sidebar';

const VynqroLoadingScreen: React.FC<{ subtitle: string }> = ({ subtitle }) => (
  <div className="min-h-screen bg-[#08090B] text-[#F4F5F7] flex flex-col items-center justify-center select-none font-sans">
    <div className="w-12 h-12 rounded-xl bg-[#101114] border border-[#22252B] flex items-center justify-center mb-4">
      <VynqroLogoMark className="w-7 h-7" />
    </div>
    <h1 className="font-semibold text-base tracking-[0.06em] text-[#F4F5F7] font-sans">VYNQRO</h1>
    <p className="text-xs text-[#6E7480] mt-1 font-normal">{subtitle}</p>
  </div>
);

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <VynqroLoadingScreen subtitle="Loading your personal wealth workspace..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const PublicAuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <VynqroLoadingScreen subtitle="Loading your personal wealth workspace..." />;
  }

  if (user) {
    if (profile?.role === 'admin' || profile?.isAdmin) {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <VynqroLoadingScreen subtitle="Verifying administrator credentials..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (profile?.role !== 'admin' && !profile?.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
