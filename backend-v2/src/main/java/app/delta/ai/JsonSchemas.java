package app.delta.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.util.Map;

/** The schemas in the code use Gemini style types (OBJECT, STRING); other providers want JSON Schema (object, string). */
final class JsonSchemas {

    private JsonSchemas() {}

    static JsonNode standard(ObjectMapper json, Map<String, Object> schema) {
        JsonNode tree = json.valueToTree(schema);
        lowerTypes(tree);
        return tree;
    }

    private static void lowerTypes(JsonNode n) {
        if (n.isObject()) {
            ObjectNode o = (ObjectNode) n;
            JsonNode t = o.get("type");
            if (t != null && t.isTextual()) o.put("type", t.asText().toLowerCase());
            o.elements().forEachRemaining(JsonSchemas::lowerTypes);
        } else if (n.isArray()) {
            n.forEach(JsonSchemas::lowerTypes);
        }
    }
}
