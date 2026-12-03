package app.delta.ai;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * AI settings. Order: Claude (Anthropic key), DeepSeek, GitHub Models (GitHub token), Gemini (Gemini key),
 * otherwise a demo client with canned answers.
 */
@ConfigurationProperties(prefix = "delta.ai")
public record AiProperties(String geminiApiKey, String model, String baseUrl, Duration timeout,
                           String anthropicApiKey, String claudeModel, String claudeBaseUrl,
                           String githubToken, String githubModel, String githubBaseUrl,
                           String deepseekApiKey, String deepseekModel, String deepseekBaseUrl) {
    public AiProperties {
        if (model == null || model.isBlank()) model = "gemini-2.5-flash";
        if (baseUrl == null || baseUrl.isBlank()) baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        if (timeout == null) timeout = Duration.ofSeconds(60);
        if (claudeModel == null || claudeModel.isBlank()) claudeModel = "claude-sonnet-5-5";
        if (claudeBaseUrl == null || claudeBaseUrl.isBlank()) claudeBaseUrl = "https://api.anthropic.com/v1";
        if (githubModel == null || githubModel.isBlank()) githubModel = "openai/gpt-4.1";
        if (githubBaseUrl == null || githubBaseUrl.isBlank()) githubBaseUrl = "https://models.github.ai/inference";
        if (deepseekModel == null || deepseekModel.isBlank()) deepseekModel = "deepseek-flash";
        if (deepseekBaseUrl == null || deepseekBaseUrl.isBlank()) deepseekBaseUrl = "https://api.deepseek.com";
    }

    public boolean hasKey() {
        return geminiApiKey != null && !geminiApiKey.isBlank();
    }

    public boolean hasDeepseekKey() {
        return deepseekApiKey != null && !deepseekApiKey.isBlank();
    }

    public boolean hasGithubToken() {
        return githubToken != null && !githubToken.isBlank();
    }

    public boolean hasClaudeKey() {
        return anthropicApiKey != null && !anthropicApiKey.isBlank();
    }
}
