import React from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from './AuthProvider';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

export const Auth: React.FC = () => {
  const { user, profile, loading } = useAuth();

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) return <div className="animate-pulse h-10 w-32 bg-gray-200 rounded-lg" />;

  if (!user) {
    return (
      <button
        onClick={login}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <LogIn size={18} />
        <span>Sign in with Google</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <UserIcon size={16} />
        <span className="font-medium">{profile?.name}</span>
        <span className="px-2 py-0.5 bg-gray-100 rounded text-xs uppercase font-bold">
          {profile?.role}
        </span>
      </div>
      <button
        onClick={logout}
        className="flex items-center gap-2 px-3 py-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </div>
  );
};
