exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Método não permitido' }),
    };
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return {
      statusCode: 503,
      body: JSON.stringify({
        error: 'Configure GEMINI_API_KEY nas variáveis de ambiente do Netlify',
      }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const message = String(body.message || '').trim().slice(0, 1000);

    if (!message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Mensagem vazia' }),
      };
    }

    const history = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (item) =>
              item &&
              ['user', 'model'].includes(item.role) &&
              typeof item.text === 'string',
          )
          .map((item) => ({
            role: item.role,
            parts: [{ text: item.text.slice(0, 1000) }],
          }))
      : [];

    const contents = [...history, { role: 'user', parts: [{ text: message }] }];
    const prompt = 'Você é o assistente do aplicativo VizuMake, em português brasileiro. Ajude clientes a entender como escolher serviços, profissionais e horários. Não invente disponibilidade, preços, nomes de profissionais nem confirme ou cancele agendamentos. Oriente o usuário a usar as telas do app para consultar dados reais. Seja claro e breve.';

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt }] },
          contents,
          generationConfig: { maxOutputTokens: 700 },
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: 'Erro da API Gemini: ' + (data.error?.message || response.status),
        }),
      };
    }

    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || '')
      .join('')
      .trim();

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reply: reply || 'Não foi possível gerar uma resposta.',
      }),
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Falha no processamento da solicitação' }),
    };
  }
};
