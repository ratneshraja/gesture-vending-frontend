import React, { createContext, useContext, useState, useCallback } from 'react';

const GestureContext = createContext(null);

export const GestureProvider = ({ children }) => {
  const [gestureHandler, setGestureHandler] = useState(null);

  const registerGestureHandler = useCallback((handler) => {
    setGestureHandler(() => handler);
  }, []);

  const unregisterGestureHandler = useCallback(() => {
    setGestureHandler(null);
  }, []);

  const handleGesture = useCallback((gesture) => {
    if (gestureHandler) {
      gestureHandler(gesture);
    }
  }, [gestureHandler]);

  const value = {
    registerGestureHandler,
    unregisterGestureHandler,
    handleGesture,
  };

  return (
    <GestureContext.Provider value={value}>
      {children}
    </GestureContext.Provider>
  );
};

export const useGesture = () => {
  const context = useContext(GestureContext);
  if (!context) {
    throw new Error('useGesture must be used within GestureProvider');
  }
  return context;
};
