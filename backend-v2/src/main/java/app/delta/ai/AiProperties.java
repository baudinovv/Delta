package app.delta.ai;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * AI settings. Order: Claude (Anthropic key), GitHub Models (free, GitHub token), Gemini (Gemini key),
 * otherwise a demo client with canned answers.
 */
@ConfigurationProperties(prefix = "delta.ai")
public record AiProperties(String geminiApiKey, String model, String baseUrl, Duration timeout,
                           String anthropicApiKey, String claudeModel, String claudeBaseUrl,
                           String githubToken, String githubModel, String githubBaseUrl) {
    public AiProperties {
        if (model == null || model.isBlank()) model = "gemini-2.5-flash";
        if (baseUrl == null || baseUrl.isBlank()) baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        if (timeout == null) timeout = Duration.ofSeconds(60);
        if (claudeModel == null || claudeModel.isBlank()) claudeModel = "claude-sonnet-5-5";
        if (claudeBaseUrl == null || claudeBaseUrl.isBlank()) claudeBaseUrl = "https://api.anthropic.com/v1";
        if (githubModel == null || githubModel.isBlank()) githubModel = "openai/gpt-4.1";
        if (githubBaseUrl == null || githubBaseUrl.isBlank()) githubBaseUrl = "https://models.github.ai/inference";
    }

    public boolean hasKey() {
        return geminiApiKey != null && !geminiApiKey.isBlank();
    }

    public boolean hasGithubToken() {
        return githubToken != null && !githubToken.isBlank();
    }

    public boolean hasClaudeKey() {
        return anthropicApiKey != null && !anthropicApiKey.isBlank();
    }
}
