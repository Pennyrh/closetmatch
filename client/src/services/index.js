import { apiService } from './apiService.js';
import { mockService } from './mockService.js';

// Prototype 2 stage 1 used local mock data; set VITE_USE_MOCK=true to run that version again.
export const service = import.meta.env.VITE_USE_MOCK === 'true' ? mockService : apiService;
