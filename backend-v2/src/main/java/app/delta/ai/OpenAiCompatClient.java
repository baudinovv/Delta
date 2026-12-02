package app.delta.ai;

import app.delta.common.ApiException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Any provider with an OpenAI style /chat/completions endpoint (DeepSeek, GitHub Models, ...).
 * Chat for the coach, photo + JSON answer for food analysis.
 */
public class OpenAiCompatClient implements AiClient {

    private static final Logger log = LoggerFactory.getLogger(OpenAiCompatClient.class);

    private final String label;
    private final String apiKey;
    private final String model;
    private final Map<String, String> headers;
    private final Map<String, Object> extraBody;
    private final RestClient http;
    private final ObjectMapper json;

    protected OpenAiCompatClient(String label, String baseUrl, String apiKey, String model, Duration timeout,
                                 ObjectMapper json, Map<String, String> headers, Map<String, Object> extraBody) {
        this.label = label;
        this.apiKey = apiKey;
        this.model = model;
        this.json = json;
        this.headers = headers;
        this.extraBody = extraBody;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout((int) timeout.toMillis());
        factory.setReadTimeout((int) timeout.toMillis());
        this.http = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    @Override
    public boolean live() {
        return true;
    }

    @Override
    public String chat(String system, List<Turn> turns) {
        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(message("system", system));
        for (Turn t : turns) messages.add(message(t.fromUser() ? "user" : "assistant", t.text()));
        return content(send(body(messages, 1024)));
    }

    @Override
    public JsonNode structured(String system, String prompt, Image image, Map<String, Object> schema) {
        String fullSystem = system + "\n\nReply with ONLY a JSON object, no markdown and no extra text, "
                + "that matches this JSON Schema:\n" + JsonSchemas.standard(json, schema);

        List<Object> parts = new ArrayList<>();
        parts.add(Map.of("type", "text", "text", prompt));
        if (image != null) {
            parts.add(Map.of("type", "image_url", "image_url",
                    Map.of("url", "data:" + image.mimeType() + ";base64," + image.base64())));
        }
        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(message("system", fullSystem));
        Map<String, Object> user = new LinkedHashMap<>();
        user.put("role", "user");
        user.put("content", parts);
        messages.add(user);

        Map<String, Object> body = body(messages, 2000);
        body.put("response_format", Map.of("type", "json_object"));

        String raw = content(send(body)).trim();
        if (raw.startsWith("```")) {
            raw = raw.replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
        }
        try {
            return json.readTree(raw);
        } catch (Exception e) {
            log.warn("{} returned non-JSON: {}", label, raw);
            throw unavailable();
        }
    }

    private static Map<String, Object> message(String role, String text) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("role", role);
        m.put("content", text);
        return m;
    }

    private Map<String, Object> body(List<Map<String, Object>> messages, int maxTokens) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("max_tokens", maxTokens);
        body.putAll(extraBody);
        return body;
    }

    private JsonNode send(Map<String, Object> body) {
        try {
            var request = http.post().uri("/chat/completions").header("Authorization", "Bearer " + apiKey);
            for (var h : headers.entrySet()) request = request.header(h.getKey(), h.getValue());
            // Some providers answer with a text/plain content type, so read the body as a string and parse it here.
            String raw = request
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);
            if (raw == null || raw.isBlank()) throw unavailable();
            return json.readTree(raw);
        } catch (JsonProcessingException e) {
            log.warn("{} returned unreadable data: {}", label, e.getMessage());
            throw unavailable();
        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_RATE_LIMIT",
                    "The AI limit is reached for now. Try again later.");
        } catch (RestClientException e) {
            log.warn("{} call failed: {}", label, e.getMessage());
            throw unavailable();
        }
    }

    private String content(JsonNode response) {
        String text = response.path("choices").path(0).path("message").path("content").asText("");
        if (text.isBlank()) {
            log.warn("{} returned no text: {}", label, response);
            throw unavailable();
        }
        return text.trim();
    }

    private static ApiException unavailable() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "The AI didn't answer. Try again.");
    }
}
