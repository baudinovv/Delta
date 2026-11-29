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

/** Anthropic Claude through the Messages API: chat for the coach, photo + JSON answer for food analysis. */
public class ClaudeClient implements AiClient {

    private static final Logger log = LoggerFactory.getLogger(ClaudeClient.class);
    private static final String API_VERSION = "2023-06-01";
    private static final String ANSWER_TOOL = "answer";

    private final RestClient http;
    private final AiProperties props;
    private final ObjectMapper json;

    public ClaudeClient(AiProperties props, ObjectMapper json) {
        this.props = props;
        this.json = json;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout((int) props.timeout().toMillis());
        factory.setReadTimeout((int) props.timeout().toMillis());
        this.http = RestClient.builder().baseUrl(props.claudeBaseUrl()).requestFactory(factory).build();
    }

    @Override
    public boolean live() {
        return true;
    }

    @Override
    public String chat(String system, List<Turn> turns) {
        // The API wants roles to alternate and to start with the user, so merge neighbours and drop a leading coach turn.
        List<Map<String, Object>> messages = new ArrayList<>();
        for (Turn t : turns) {
            String role = t.fromUser() ? "user" : "assistant";
            if (messages.isEmpty() && !t.fromUser()) continue;
            if (!messages.isEmpty() && role.equals(messages.get(messages.size() - 1).get("role"))) {
                Map<String, Object> last = messages.get(messages.size() - 1);
                last.put("content", last.get("content") + "\n\n" + t.text());
            } else {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("role", role);
                m.put("content", t.text());
                messages.add(m);
            }
        }
        Map<String, Object> body = base(system, messages, 1024);
        return text(send(body));
    }

    @Override
    public JsonNode structured(String system, String prompt, Image image, Map<String, Object> schema) {
        List<Object> content = new ArrayList<>();
        if (image != null) {
            content.add(Map.of("type", "image", "source",
                    Map.of("type", "base64", "media_type", image.mimeType(), "data", image.base64())));
        }
        content.add(Map.of("type", "text", "text", prompt));

        Map<String, Object> body = base(system, List.of(Map.of("role", "user", "content", content)), 2000);
        Map<String, Object> tool = new LinkedHashMap<>();
        tool.put("name", ANSWER_TOOL);
        tool.put("description", "Return the final answer as structured data.");
        tool.put("input_schema", JsonSchemas.standard(json, schema));
        body.put("tools", List.of(tool));
        body.put("tool_choice", Map.of("type", "tool", "name", ANSWER_TOOL));

        JsonNode response = send(body);
        for (JsonNode block : response.path("content")) {
            if ("tool_use".equals(block.path("type").asText()) && block.hasNonNull("input")) {
                return block.get("input");
            }
        }
        log.warn("Claude returned no tool result: {}", response);
        throw unavailable();
    }

    private Map<String, Object> base(String system, List<?> messages, int maxTokens) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", props.claudeModel());
        body.put("max_tokens", maxTokens);
        body.put("system", system);
        body.put("messages", messages);
        return body;
    }

    private JsonNode send(Map<String, Object> body) {
        try {
            JsonNode r = http.post()
                    .uri("/messages")
                    .header("x-api-key", props.anthropicApiKey())
                    .header("anthropic-version", API_VERSION)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            if (r == null) throw unavailable();
            return r;
        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_RATE_LIMIT",
                    "The AI limit is reached for now. Try again in a minute.");
        } catch (RestClientException e) {
            log.warn("Claude call failed: {}", e.getMessage());
            throw unavailable();
        }
    }

    private String text(JsonNode response) {
        StringBuilder out = new StringBuilder();
        for (JsonNode block : response.path("content")) {
            if ("text".equals(block.path("type").asText())) out.append(block.path("text").asText(""));
        }
        if (out.isEmpty()) {
            log.warn("Claude returned no text: {}", response);
            throw unavailable();
        }
        return out.toString().trim();
    }

    private static ApiException unavailable() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "The AI didn't answer. Try again.");
    }
}
