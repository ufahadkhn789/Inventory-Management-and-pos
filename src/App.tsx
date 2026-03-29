import React, { useState, Component, ErrorInfo, ReactNode } from 'react';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { POS } from './components/POS';
import { Reports } from './components/Reports';
import { Store, LogIn, AlertCircle } from 'lucide-react';
import { Auth } from './components/Auth';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-gray-500 font-medium animate-pulse">Loading ProPOS...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-lg w-full text-center space-y-8 border border-gray-100">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto rotate-3 hover:rotate-0 transition-transform duration-300">
            <Store size={48} />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">ProPOS System</h1>
            <p className="text-gray-500 text-lg">Professional Inventory & Point of Sale Solution</p>
          </div>
          <div className="bg-blue-50/50 p-6 rounded-2xl text-left space-y-3">
            <h3 className="font-bold text-blue-900 flex items-center gap-2">
              <LogIn size={18} />
              Access Required
            </h3>
            <p className="text-sm text-blue-800 leading-relaxed">
              Please sign in with your authorized Google account to access the dashboard, manage inventory, and process sales.
            </p>
          </div>
          <div className="flex justify-center pt-4">
            <Auth />
          </div>
          <p className="text-xs text-gray-400">
            Securely powered by Firebase Authentication & Firestore
          </p>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'inventory' && <Inventory />}
      {activeTab === 'pos' && <POS />}
      {activeTab === 'reports' && <Reports />}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
