import React, { useState } from 'react';
import { SignIn } from './SignIn';
import { SignUp } from './SignUp';
import { Calendar } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Calendar className="w-12 h-12 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">SlotSwapper</h1>
          <p className="text-gray-600">Swap time slots with your peers</p>
        </div>

        {mode === 'signin' ? (
          <SignIn onToggleMode={() => setMode('signup')} />
        ) : (
          <SignUp onToggleMode={() => setMode('signin')} />
        )}
      </div>
    </div>
  );
};
