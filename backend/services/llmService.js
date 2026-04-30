require('dotenv').config();

const HF_TOKEN = process.env.HF_TOKEN || '';
const MODEL_URL = process.env.MODEL_URL || 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';

const hfQuery = async (prompt) => {
  if (!HF_TOKEN || HF_TOKEN === 'your_huggingface_token_here') {
    return null; // Signals we should use fallback
  }

  console.log('Fetching from MODEL_URL:', MODEL_URL);
  const response = await fetch(MODEL_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { max_new_tokens: 1000, temperature: 0.7 }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HF Error: ${response.status} - ${errorText}`);
  }
  
  const data = await response.json();
  return data[0].generated_text;
};

const expandQuery = async (context) => {
  const { disease, additionalQuery } = context;
  
  if (!HF_TOKEN || HF_TOKEN === 'your_huggingface_token_here') {
    return `${disease} ${additionalQuery}`;
  }

  const prompt = `[INST] Expand the following medical search query into a more comprehensive search string for research publications.
  Disease: ${disease}
  Query: ${additionalQuery}
  Return only the expanded search string, no other text. [/INST]`;
  
  try {
    const expanded = await hfQuery(prompt);
    if (!expanded) return `${disease} ${additionalQuery}`;
    return expanded.split('[/INST]').pop().trim();
  } catch (err) {
    console.error('LLM Expansion Error:', err.message);
    return `${disease} ${additionalQuery}`;
  }
};

const mockGenerate = (userIntent, context, researchData) => {
  const { disease, patientName } = context;
  const { publications, clinicalTrials } = researchData;

  let insights = publications.slice(0, 3).map(p => `- ${p.title} (${p.year}): Explores outcomes in ${disease} and related treatments.`).join('\n');
  let trials = clinicalTrials.slice(0, 2).map(t => `- ${t.title}: Currently ${t.recruitingStatus} at ${t.location}.`).join('\n');

  return `### Condition Overview
Based on your interest in ${disease}, we have retrieved the latest academic publications and clinical trials.

### Research Insights
Recent studies indicate a focus on emerging therapies and clinical outcomes for patients like ${patientName}. 
${insights || "No specific publications found for this query."}

### Clinical Trials Update
There are several active trials exploring ${disease}:
${trials || "No active trials found in this region."}

### Personalized Note
As your health research companion, I recommend reviewing these sources to discuss with your healthcare provider. Note: This is an AI-generated summary of retrieved research.`;
};

const generateResearchResponse = async (userIntent, context, researchData) => {
  const { disease, patientName } = context;
  
  // Use mock if token is missing
  if (!HF_TOKEN || HF_TOKEN === 'your_huggingface_token_here') {
    return mockGenerate(userIntent, context, researchData);
  }

  const { publications, clinicalTrials } = researchData;

  const pubList = publications.slice(0, 5).map((p, i) => `${i+1}. ${p.title} (${p.year}) - ${p.authors.slice(0, 2).join(', ')}`).join('\n');
  const trialList = clinicalTrials.slice(0, 3).map((t, i) => `${i+1}. ${t.title} - Status: ${t.recruitingStatus}`).join('\n');

  const prompt = `[INST] You are Curalink, a premium AI Medical Research Assistant. 
  Patient: ${patientName}
  Disease: ${disease}
  User Query: ${userIntent}

  Contextual Research:
  PUBLICATIONS:
  ${pubList}

  CLINICAL TRIALS:
  ${trialList}

  Task: Provide a structured response with:
  1. Condition Overview
  2. Research Insights (based on publications)
  3. Clinical Trials Update
  4. Personalized Recommendation (Source-backed)
  
  Be precise, empathetic, and cite sources. If information is missing, do not hallucinate. [/INST]`;

  try {
    const rawResponse = await hfQuery(prompt);
    if (!rawResponse) return mockGenerate(userIntent, context, researchData);
    return rawResponse.split('[/INST]').pop().trim();
  } catch (err) {
    console.error('LLM Generation Error:', err.message);
    return mockGenerate(userIntent, context, researchData);
  }
};

module.exports = { expandQuery, generateResearchResponse };
