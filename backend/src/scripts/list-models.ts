
import dotenv from 'dotenv';
import path from 'path';

// Load env vars from the backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const apiKey = process.env.GEMINI_API_KEY;

async function check() {
    console.log('🔍 Querying Google API for available models...');
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error('❌ API Error:', data.error);
        } else {
            console.log('✅ API Connection Successful!');
            if (data.models) {
                console.log('📜 Available Models:');
                data.models.forEach((m: any) => {
                    const supported = m.supportedGenerationMethods?.includes('generateContent') ? '✅' : '❌';
                    console.log(`- ${m.name} [Type: ${supported ? 'Content' : 'Other'}]`);
                });
            } else {
                console.log('⚠️ No models returned (empty list).');
            }
        }
    } catch (e) {
        console.error('❌ Fetch error:', e);
    }
}

check();
