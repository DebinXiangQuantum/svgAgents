import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.Gemini_APIKEY;

if (!API_KEY) {
  throw new Error('Gemini API key not found in .env file');
}

const genAI = new GoogleGenerativeAI(API_KEY);

export const getModel = (modelName = 'gemini-2.0-flash-exp') => {
  return genAI.getGenerativeModel({ model: modelName });
};

export default genAI;
