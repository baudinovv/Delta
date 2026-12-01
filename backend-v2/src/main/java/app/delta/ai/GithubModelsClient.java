package app.delta.ai;

import app.delta.common.ApiException;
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

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * GitHub Models: free, rate-limited OpenAI-compatible chat completions with a GitHub token.
 * Works with vision models such as openai/gpt-4.1 and openai/gpt-4.1-mini.
 */
public class GithubModelsClient implements AiClient {

    private static final Logger log = LoggerFactory.getLogger(GithubModelsClient.class);

    private final RestClient http;
    private final AiProperties props;
    private final ObjectMapper json;

    public GithubModelsClient(AiProperties props, ObjectMapper json) {
        this.props = props;
        this.json = json;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout((int) props.timeout().toMillis());
        factory.setReadTimeout((int) props.timeout().toMillis());
        this.http = RestClient.builder().baseUrl(props.githubBaseUrl()).requestFactory(factory).build();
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
        Map<String, Object> body = body(messages, 1024);
        return content(send(body));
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
            log.warn("GitHub Models returned non-JSON: {}", raw);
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
        body.put("model", props.githubModel());
        body.put("messages", messages);
        body.put("max_tokens", maxTokens);
        return body;
    }

    private JsonNode send(Map<String, Object> body) {
        try {
            // GitHub answers with a text/plain content type, so read the body as a string and parse it here.
            String raw = http.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + props.githubToken())
                    .header("Accept", "application/vnd.github+json")
                    .header("X-GitHub-Api-Version", "2022-11-28")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);
            if (raw == null || raw.isBlank()) throw unavailable();
            return json.readTree(raw);
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            log.warn("GitHub Models returned unreadable data: {}", e.getMessage());
            throw unavailable();
        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_RATE_LIMIT",
                    "The free AI limit is reached for now. Try again later.");
        } catch (RestClientException e) {
            log.warn("GitHub Models call failed: {}", e.getMessage());
            throw unavailable();
        }
    }

    private String content(JsonNode response) {
        String text = response.path("choices").path(0).path("message").path("content").asText("");
        if (text.isBlank()) {
            log.warn("GitHub Models returned no text: {}", response);
            throw unavailable();
        }
        return text.trim();
    }

    private static ApiException unavailable() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "The AI didn't answer. Try again.");
    }
}
