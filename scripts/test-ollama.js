
import axios from 'axios';

async function testOllama() {
    const url = 'http://localhost:11434/api/tags';
    console.log(`Testing connection to ${url}...`);
    try {
        const response = await axios.get(url);
        console.log('Success! Status:', response.status);
        console.log('Models available:', response.data.models.map(m => m.name));
    } catch (error) {
        console.error('Connection failed:', error.message);
        if (error.code) console.error('Error code:', error.code);
    }
}

testOllama();
