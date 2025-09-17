import React from 'react';
import { Cpu } from 'lucide-react';

const LoadingScreen = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary circuit-pattern flex items-center justify-center">
      <div className="text-center">
        {/* Logo */}
        <div className="mb-8">
          <img 
            src="https://customer-assets.emergentagent.com/job_3e5f9cc3-99b2-461c-a85d-ab0b56a8f8ca/artifacts/9yzpt6u0_m1.PNG" 
            alt="modQ Logo" 
            className="w-24 h-24 mx-auto mb-4 animate-pulse"
          />
          <h1 className="text-brand text-4xl mb-2">modQ</h1>
        </div>

        {/* Loading Animation */}
        <div className="mb-6">
          <div className="loading-spinner mx-auto mb-4" />
          <div className="flex items-center justify-center space-x-2">
            <Cpu className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-lg text-text-secondary">{message}</span>
          </div>
        </div>

        {/* Progress Indicators */}
        <div className="flex space-x-2 justify-center">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary animate-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;