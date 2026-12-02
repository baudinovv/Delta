package app.delta.ai;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Map;

/**
 * DeepSeek API (OpenAI compatible). The default model accepts images, so it serves both the coach and food photos.
 * Thinking mode is switched off: it is slower and its reasoning would eat into the answer's token budget.
 */
public class DeepSeekClient extends OpenAiCompatClient {
    public DeepSeekClient(AiProperties p, ObjectMapper json) {
        super("DeepSeek", p.deepseekBaseUrl(), p.deepseekApiKey(), p.deepseekModel(), p.timeout(), json,
                Map.of(), Map.of("thinking", Map.of("type", "disabled")));
    }
}
