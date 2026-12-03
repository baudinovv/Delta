package app.delta.ai;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Map;

/** GitHub Models: OpenAI compatible chat completions with a GitHub token (vision models such as openai/gpt-4.1). */
public class GithubModelsClient extends OpenAiCompatClient {
    public GithubModelsClient(AiProperties p, ObjectMapper json) {
        super("GitHub Models", p.githubBaseUrl(), p.githubToken(), p.githubModel(), p.timeout(), json,
                Map.of("Accept", "application/vnd.github+json", "X-GitHub-Api-Version", "2022-11-28"), Map.of());
    }
}
