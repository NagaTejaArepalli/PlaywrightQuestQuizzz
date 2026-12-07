import { state, DEFAULT_GEMINI_MODEL, getGeminiApiKey, getGeminiModel } from './state.js?v=4';
import { playSound, showToast } from './audio-fx.js?v=4';
import { getTrack } from './tracks/index.js?v=4';

export function updateSettingsUI() {
  const key = getGeminiApiKey();
  const statusBadge = document.getElementById('settings-key-status');
  const keyInput = document.getElementById('settings-api-key-input');
  const modelInput = document.getElementById('settings-model-input');

  if (keyInput) keyInput.value = key;
  const customModel = (localStorage.getItem('playwright_quest_gemini_model') || '').trim();
  if (modelInput) modelInput.value = customModel;

  if (statusBadge) {
    if (key) {
      statusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-extrabold border-2 border-[#1E1B4B] bg-[#D3F9D8] text-[#1E1B4B]';
      statusBadge.textContent = '✅ API Key Saved';
    } else {
      statusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-extrabold border-2 border-[#1E1B4B] bg-[#FFF9DB] text-[#1E1B4B]';
      statusBadge.textContent = '⚪ No Key Set';
    }
  }

  const emailToggle = document.getElementById('settings-email-toggle');
  if (emailToggle) {
    emailToggle.checked = state.profile.emailNotifications !== false;
  }
}

export function openSettingsModal() {
  playSound('pop');
  updateSettingsUI();
  const modal = document.getElementById('settings-modal');
  if (modal) modal.classList.remove('hidden');
}

export function closeSettingsModal() {
  playSound('pop');
  const modal = document.getElementById('settings-modal');
  if (modal) modal.classList.add('hidden');
  const testStatus = document.getElementById('settings-test-status');
  if (testStatus) testStatus.classList.add('hidden');
}

export async function testGeminiConnection() {
  const keyInput = document.getElementById('settings-api-key-input');
  const modelInput = document.getElementById('settings-model-input');
  const testStatus = document.getElementById('settings-test-status');
  const key = (keyInput?.value || getGeminiApiKey() || '').trim();
  const modelInputVal = (modelInput?.value || '').trim();
  const chosenModel = modelInputVal || getGeminiModel() || DEFAULT_GEMINI_MODEL;

  if (!key) {
    showToast('Please enter an API key to test.', 'warning');
    if (testStatus) {
      testStatus.classList.remove('hidden');
      testStatus.className = 'p-3 bg-[#FFE3E3] rounded-xl border-2 border-[#1E1B4B] text-xs font-bold text-[#E63946]';
      testStatus.textContent = '⚠️ Please enter an API key first.';
    }
    return;
  }

  if (testStatus) {
    testStatus.classList.remove('hidden');
    testStatus.className = 'p-3 bg-[#FFF9DB] rounded-xl border-2 border-[#1E1B4B] text-xs font-bold text-[#1E1B4B]';
    testStatus.textContent = `⏳ Testing connection to ${chosenModel}${!modelInputVal ? ' (Default)' : ''}...`;
  }

  try {
    const testPayload = {
      contents: [{ parts: [{ text: "Respond with the word 'OK'." }] }]
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${chosenModel}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload)
    });

    if (res.ok) {
      playSound('correct');
      testStatus.className = 'p-3 bg-[#D3F9D8] rounded-xl border-2 border-[#1E1B4B] text-xs font-bold text-[#1B5E20]';
      testStatus.textContent = `✅ Connection successful! Connected using ${chosenModel}${!modelInputVal ? ' (Default)' : ''}.`;
      showToast(`Connected to ${chosenModel}! 🚀`, 'success');
    } else {
      const errJson = await res.json().catch(() => ({}));
      const errMsg = errJson?.error?.message || `HTTP ${res.status}`;
      playSound('wrong');
      testStatus.className = 'p-3 bg-[#FFE3E3] rounded-xl border-2 border-[#1E1B4B] text-xs font-bold text-[#E63946]';
      let userFriendlyMsg = errMsg;
      if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('not valid')) {
        userFriendlyMsg = 'Invalid API key. Please check your key from Google AI Studio.';
      } else if (errMsg.includes('QUOTA') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        userFriendlyMsg = 'Quota limit reached on this key in Google AI Studio.';
      }
      testStatus.textContent = `❌ Connection Failed (${chosenModel}): ${userFriendlyMsg}`;
      showToast(`Test failed: ${userFriendlyMsg}`, 'error');
    }
  } catch (err) {
    playSound('wrong');
    if (testStatus) {
      testStatus.className = 'p-3 bg-[#FFE3E3] rounded-xl border-2 border-[#1E1B4B] text-xs font-bold text-[#E63946]';
      testStatus.textContent = `❌ Network Error: ${err.message || 'Could not connect to Gemini service'}`;
    }
    showToast('Network error during connection test.', 'error');
  }
}

export async function generateQuestionsWithGemini(trackId, dayObj, count) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    showToast('Please add your Gemini API key in ⚙️ Settings to generate custom AI questions!', 'warning');
    openSettingsModal();
    throw new Error('Gemini API key is required. Click ⚙️ to add your key.');
  }

  const track = getTrack(trackId);
  const model = getGeminiModel() || DEFAULT_GEMINI_MODEL;

  const previousQuestions = state.savedQuizzes
    .filter(q => (q.trackId || 'playwright') === track.id && q.dayNumber === dayObj.day)
    .flatMap(q => q.questions.map(item => item.question))
    .slice(0, 15);

  const avoidClause = previousQuestions.length > 0
    ? `Avoid repeating these previously asked questions:\n- ${previousQuestions.join('\n- ')}`
    : '';

  const systemPrompt = `You are "Sensei Script", a ${track.senseiRole}.
You are conducting a practical technical interview for a QA / SDET engineer.
IMPORTANT RULE: Never mention any number of years of experience anywhere in your output.
${track.promptFocusRule}
Every single question MUST have:
- A balanced mix of question types across the set: "Conceptual", "Code Challenge", "Real-World Scenario", and "Interview Q".
- 4 realistic, plausible options.
- A thorough 'explanation' detailing BOTH why the correct answer works AND why the key distractors fail.
- ${track.promptCodeRule}
- A sharp 'proTip' giving practical advice on what top interviewers look for or a production best practice.`;

  const userPrompt = `Generate exactly ${count} fresh, non-repeating ${track.fullTitle} quiz questions for:
Topic: ${dayObj.title}
Focus Areas: ${dayObj.subtopics.join(', ')}
Description: ${dayObj.desc}
${avoidClause}

${track.promptSnippetRule}
Mix difficulties across "Core", "Tricky", and "Senior Interview".`;

  const payload = {
    contents: [{ parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            question: { type: "STRING" },
            type: { type: "STRING", enum: ["Conceptual", "Code Challenge", "Real-World Scenario", "Interview Q"] },
            difficulty: { type: "STRING", enum: ["Core", "Tricky", "Senior Interview"] },
            topicTag: { type: "STRING" },
            codeSnippet: { type: "STRING" },
            options: { type: "ARRAY", items: { type: "STRING" } },
            correctIndex: { type: "INTEGER" },
            explanation: { type: "STRING" },
            bestPracticeCode: { type: "STRING" },
            proTip: { type: "STRING" }
          },
          required: [
            "question", "type", "difficulty", "topicTag", "codeSnippet",
            "options", "correctIndex", "explanation", "bestPracticeCode", "proTip"
          ]
        }
      }
    }
  };

  let parsed = null;
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData?.error?.message || `HTTP ${response.status}`;
      if (response.status === 400 && errMsg.toLowerCase().includes('api key')) {
        throw new Error(`Invalid Gemini API Key: ${errMsg}`);
      }
      if (response.status === 429) {
        throw new Error(`Gemini Quota Exceeded: ${errMsg}`);
      }
      throw new Error(`Gemini Error: ${errMsg}`);
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error(`Empty response received from ${model}`);

    parsed = JSON.parse(rawText);
  } catch (err) {
    console.warn(`Gemini generation with ${model} failed:`, err);
    throw err;
  }

  if (!parsed || !Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Failed to generate questions with Gemini');
  }

  return parsed.slice(0, count).map((q, idx) => ({
    id: `${track.id}-d${dayObj.day}-${Date.now()}-${idx}`,
    question: String(q.question || ''),
    type: q.type || 'Interview Q',
    difficulty: q.difficulty || 'Core',
    topicTag: q.topicTag || dayObj.subtopics[0],
    codeSnippet: String(q.codeSnippet || '').trim(),
    options: Array.isArray(q.options) && q.options.length === 4
      ? q.options.map(String)
      : ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndex: (typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < 4) ? q.correctIndex : 0,
    explanation: String(q.explanation || ''),
    bestPracticeCode: String(q.bestPracticeCode || '').trim(),
    proTip: String(q.proTip || ''),
    userAnswer: null,
    isBookmarked: false
  }));
}
