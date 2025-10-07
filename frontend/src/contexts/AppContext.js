import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { apiService } from '../services/api';

const AppContext = createContext();

const initialState = {
  loading: false,
  error: null,
  modelInfo: null,
  health: null,
  predictions: [],
  availableBridges: [],
  selectedRoute: {
    sourceChain: '',
    destinationChain: '',
    token: '',
  },
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_MODEL_INFO':
      return { ...state, modelInfo: action.payload };
    case 'SET_HEALTH':
      return { ...state, health: action.payload };
    case 'SET_PREDICTIONS':
      return { ...state, predictions: action.payload };
    case 'SET_AVAILABLE_BRIDGES':
      return { ...state, availableBridges: action.payload };
    case 'SET_SELECTED_ROUTE':
      return { ...state, selectedRoute: action.payload };
    case 'CLEAR_PREDICTIONS':
      return { ...state, predictions: [] };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        
        const [health, modelInfo] = await Promise.all([
          apiService.getHealth(),
          apiService.getModelInfo(),
        ]);
        
        dispatch({ type: 'SET_HEALTH', payload: health });
        dispatch({ type: 'SET_MODEL_INFO', payload: modelInfo });
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: error.response?.data?.detail || error.message 
        });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadInitialData();
  }, []);

  const loadAvailableBridges = async (sourceChain, destinationChain, token) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });
      
      const bridges = await apiService.getAvailableBridges(sourceChain, destinationChain, token);
      dispatch({ type: 'SET_AVAILABLE_BRIDGES', payload: bridges.available_bridges });
      
      return bridges.available_bridges;
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error.response?.data?.detail || error.message 
      });
      return [];
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const predictFee = async (predictionData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });
      
      const result = await apiService.predictFee(predictionData);
      return result;
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error.response?.data?.detail || error.message 
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const compareBridges = async (compareData) => {
    try {
      console.log('compareBridges called with:', compareData);
      console.log('compareBridges data types:', {
        source_chain: typeof compareData.source_chain,
        destination_chain: typeof compareData.destination_chain,
        token: typeof compareData.token,
        bridges: typeof compareData.bridges
      });
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });
      
      const result = await apiService.compareBridges(compareData);
      console.log('compareBridges result:', result);
      dispatch({ type: 'SET_PREDICTIONS', payload: result.predictions });
      return result;
    } catch (error) {
      console.error('compareBridges error:', error);
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error.response?.data?.detail || error.message 
      });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearPredictions = () => {
    dispatch({ type: 'CLEAR_PREDICTIONS' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    loadAvailableBridges,
    predictFee,
    compareBridges,
    clearPredictions,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

