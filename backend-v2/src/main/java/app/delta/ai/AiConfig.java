package app.delta.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AiConfig {

    private static final Logger log = LoggerFactory.getLogger(AiConfig.class);

    @Bean
    public AiClient aiClient(AiProperties props, ObjectMapper json) {
        if (props.hasClaudeKey()) {
            log.info("AI: Claude model {}", props.claudeModel());
            return new ClaudeClient(props, json);
        }
        if (props.hasDeepseekKey()) {
            log.info("AI: DeepSeek model {}", props.deepseekModel());
            return new DeepSeekClient(props, json);
        }
        if (props.hasGithubToken()) {
            log.info("AI: GitHub Models model {}", props.githubModel());
            return new GithubModelsClient(props, json);
        }
        if (props.hasKey()) {
            log.info("AI: Gemini model {}", props.model());
            return new GeminiClient(props, json);
        }
        log.warn("AI: no AI key set (ANTHROPIC_API_KEY, DEEPSEEK_API_KEY, GITHUB_MODELS_TOKEN or GEMINI_API_KEY), using demo answers");
        return new DemoAiClient(json);
    }
}
