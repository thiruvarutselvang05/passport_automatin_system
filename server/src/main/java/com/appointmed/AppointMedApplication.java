package com.appointmed;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.mail.MailSenderAutoConfiguration;
import org.springframework.boot.autoconfigure.mail.MailSenderValidatorAutoConfiguration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * AppointMed — 210-feature Healthcare Scheduling Platform
 *
 * Mail auto-configuration is excluded here so our custom MailConfig
 * bean always wins, preventing startup failures when SMTP credentials
 * are not yet configured (placeholder values in application.properties).
 */
@SpringBootApplication(exclude = {
    MailSenderAutoConfiguration.class,
    MailSenderValidatorAutoConfiguration.class
})
@EnableMongoAuditing
@EnableAsync
@EnableScheduling
public class AppointMedApplication {
    public static void main(String[] args) {
        SpringApplication.run(AppointMedApplication.class, args);
    }
}
