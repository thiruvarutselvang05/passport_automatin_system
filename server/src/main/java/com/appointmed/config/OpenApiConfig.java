package com.appointmed.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.*;

/** Feature #149 — Swagger/OpenAPI documentation */
@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI appointMedOpenAPI() {
        return new OpenAPI()
            .info(new Info().title("AppointMed API").version("1.0.0")
                .description("210-feature healthcare appointment platform")
                .contact(new Contact().name("AppointMed Team").email("api@appointmed.com"))
                .license(new License().name("MIT")))
            .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
            .components(new Components().addSecuritySchemes("bearerAuth",
                new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
