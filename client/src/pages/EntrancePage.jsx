import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function EntrancePage() {
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleGetStarted = () => {
    setIsTransitioning(true);
    // Wait for animation to complete before navigating
    setTimeout(() => {
      navigate('/home');
    }, 1000);
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center transition-all duration-1000 ${
      isTransitioning ? 'opacity-0' : 'opacity-100'
    }`}
    style={{
      perspective: '1200px',
    }}>
      {/* Background with gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 -z-10" />
      
      {/* Mobile phone frame mockup */}
      <div className={`relative w-full max-w-sm px-4 transition-all duration-1000 ${
        isTransitioning ? 'scale-[5] opacity-0' : 'scale-100 opacity-100'
      }`}
      style={{
        transformOrigin: 'center',
      }}>
        <div className="rounded-3xl shadow-2xl bg-white overflow-hidden border-8 border-gray-900/10">
          {/* Phone notch / status bar area */}
          <div className="h-8 bg-white flex items-center justify-center text-xs text-gray-400">
            <div className="w-full max-w-xs flex justify-between px-6 items-center">
              <span>9:41</span>
              <div className="flex gap-1">
                <span>📶</span>
                <span>📡</span>
                <span>🔋</span>
              </div>
            </div>
          </div>

          {/* Main content area with gradient overlay */}
          <div className="relative h-96 bg-gradient-to-br from-orange-200 via-pink-100 to-purple-100 overflow-hidden flex flex-col items-center justify-center p-8">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-pink-300 rounded-full blur-3xl opacity-30 -mr-20 -mt-20" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-300 rounded-full blur-3xl opacity-20 -ml-16 -mb-16" />

            {/* Content */}
            <div className="relative z-10 text-center">
              {/* Main headline */}
              <h1 className="text-4xl font-bold text-gray-800 mb-2 leading-tight">
                Wanna explore
              </h1>
              <h1 className="text-4xl font-bold text-gray-700 mb-2 leading-tight">
                the world of
              </h1>
              <h2 className="text-5xl font-black bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-4">
                clients &
              </h2>
              <h2 className="text-5xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-6">
                freelancers
              </h2>

              {/* Description */}
              <p className="text-sm text-gray-700 leading-relaxed mb-8 max-w-xs">
                Connect, collaborate, and create something amazing together.
              </p>

              {/* Get Started Button */}
              <button
                onClick={handleGetStarted}
                className="w-full max-w-xs py-3 px-6 rounded-full font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transform transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
              >
                Get Started
              </button>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="h-8 bg-white flex items-center justify-center">
            <div className="w-24 h-1 bg-gray-900 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
