
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars from the backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function listModels() {
    console.log('🔑 Checking API Key:', process.env.GEMINI_API_KEY ? 'Present' : 'Missing');

    if (!process.env.GEMINI_API_KEY) {
        console.error('❌ GEMINI_API_KEY is missing in .env');
        process.exit(1);
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    try {
        // Unfortunately the SDK doesn't expose listModels directly on the main class easily in 0.1.x, 
        // but let's try to use the model directly to check specific ones.
        // Actually, newer versions might have a model listing manager.
        // Let's try to just generate content with a few likely candidates.

        const modelsToTest = [
            'gemini-1.5-flash',
            'gemini-1.5-flash-latest',
            'gemini-1.5-flash-001',
            'gemini-1.5-flash-002',
            'gemini-flash-latest',
            'gemini-2.0-flash',
            'gemini-1.5-pro'
        ];

        console.log('🔍 Testing models...');

        for (const modelName of modelsToTest) {
            console.log(`\nTesting ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('Hello, are you there?');
                const response = result.response;
                console.log(`✅ Success with ${modelName}!`);
                console.log(`Response: ${response.text()}`);
                return; // Found a working one!
            } catch (error: any) {
                console.log(`❌ Failed ${modelName}: ${error.message}`);
                if (error.status) console.log(`Status: ${error.status}`);
            }
        }

    } catch (error) {
        console.error('Fatal error:', error);
    }
}

listModels();
