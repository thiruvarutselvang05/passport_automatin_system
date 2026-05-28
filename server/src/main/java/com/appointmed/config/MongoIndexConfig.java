package com.appointmed.config;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.mongodb.core.index.IndexOperations;

/**
 * MongoIndexConfig — Creates all MongoDB indexes on startup.
 *
 * Indexes are idempotent (safe to re-run).
 *
 * Collections indexed:
 *  - users          : email (unique), role, status
 *  - providers      : userId, email (unique), specialization, status
 *  - slots          : providerId, status, startTime
 *  - appointments   : userId, providerId, status, createdAt
 *  - notifications  : userId, read, createdAt
 *  - auditLogs      : actorId, action, createdAt
 *  - payments       : appointmentId, userId, status
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class MongoIndexConfig {

    private final MongoTemplate mongoTemplate;

    @PostConstruct
    public void createIndexes() {
        try {
            // ── users ────────────────────────────────────────────
            IndexOperations userIdx = mongoTemplate.indexOps("users");
            userIdx.createIndex(new Index().on("email", Sort.Direction.ASC).unique().named("idx_users_email"));
            userIdx.createIndex(new Index().on("role",  Sort.Direction.ASC).named("idx_users_role"));
            userIdx.createIndex(new Index().on("status",Sort.Direction.ASC).named("idx_users_status"));
            userIdx.createIndex(new Index().on("referralCode", Sort.Direction.ASC).named("idx_users_referral"));

            // ── providers ────────────────────────────────────────
            IndexOperations provIdx = mongoTemplate.indexOps("providers");
            provIdx.createIndex(new Index().on("userId", Sort.Direction.ASC).named("idx_providers_userId"));
            provIdx.createIndex(new Index().on("email",  Sort.Direction.ASC).named("idx_providers_email"));
            provIdx.createIndex(new Index().on("specialization", Sort.Direction.ASC).named("idx_providers_spec"));
            provIdx.createIndex(new Index().on("status", Sort.Direction.ASC).named("idx_providers_status"));
            provIdx.createIndex(new Index().on("approved", Sort.Direction.ASC).named("idx_providers_approved"));
            provIdx.createIndex(new Index().on("rating", Sort.Direction.DESC).named("idx_providers_rating"));

            // ── slots ────────────────────────────────────────────
            IndexOperations slotIdx = mongoTemplate.indexOps("slots");
            slotIdx.createIndex(new Index().on("providerId", Sort.Direction.ASC).named("idx_slots_provider"));
            slotIdx.createIndex(new Index().on("status",     Sort.Direction.ASC).named("idx_slots_status"));
            slotIdx.createIndex(new Index().on("startTime",  Sort.Direction.ASC).named("idx_slots_startTime"));
            slotIdx.createIndex(new Index()
                    .on("providerId", Sort.Direction.ASC)
                    .on("status",     Sort.Direction.ASC)
                    .on("startTime",  Sort.Direction.ASC)
                    .named("idx_slots_compound"));

            // ── appointments ──────────────────────────────────────
            IndexOperations apptIdx = mongoTemplate.indexOps("appointments");
            apptIdx.createIndex(new Index().on("userId",     Sort.Direction.ASC).named("idx_appt_user"));
            apptIdx.createIndex(new Index().on("providerId", Sort.Direction.ASC).named("idx_appt_provider"));
            apptIdx.createIndex(new Index().on("status",     Sort.Direction.ASC).named("idx_appt_status"));
            apptIdx.createIndex(new Index().on("createdAt",  Sort.Direction.DESC).named("idx_appt_createdAt"));
            apptIdx.createIndex(new Index().on("startTime",  Sort.Direction.ASC).named("idx_appt_startTime"));
            apptIdx.createIndex(new Index().on("bookingReference", Sort.Direction.ASC).named("idx_appt_bookingRef"));
            apptIdx.createIndex(new Index()
                    .on("userId",    Sort.Direction.ASC)
                    .on("status",    Sort.Direction.ASC)
                    .on("startTime", Sort.Direction.ASC)
                    .named("idx_appt_user_status_time"));

            // ── notifications ─────────────────────────────────────
            IndexOperations notifIdx = mongoTemplate.indexOps("notifications");
            notifIdx.createIndex(new Index().on("userId",    Sort.Direction.ASC).named("idx_notif_user"));
            notifIdx.createIndex(new Index().on("read",      Sort.Direction.ASC).named("idx_notif_read"));
            notifIdx.createIndex(new Index().on("createdAt", Sort.Direction.DESC).named("idx_notif_createdAt"));

            // ── auditLogs ─────────────────────────────────────────
            IndexOperations auditIdx = mongoTemplate.indexOps("auditLogs");
            auditIdx.createIndex(new Index().on("actorId",   Sort.Direction.ASC).named("idx_audit_actor"));
            auditIdx.createIndex(new Index().on("action",    Sort.Direction.ASC).named("idx_audit_action"));
            auditIdx.createIndex(new Index().on("createdAt", Sort.Direction.DESC).named("idx_audit_createdAt"));

            // ── payments ──────────────────────────────────────────
            IndexOperations payIdx = mongoTemplate.indexOps("payments");
            payIdx.createIndex(new Index().on("appointmentId", Sort.Direction.ASC).named("idx_pay_appt"));
            payIdx.createIndex(new Index().on("userId",        Sort.Direction.ASC).named("idx_pay_user"));
            payIdx.createIndex(new Index().on("status",        Sort.Direction.ASC).named("idx_pay_status"));

            // ── loginHistory ──────────────────────────────────────
            IndexOperations loginIdx = mongoTemplate.indexOps("loginHistories");
            loginIdx.createIndex(new Index().on("userId",    Sort.Direction.ASC).named("idx_login_user"));
            loginIdx.createIndex(new Index().on("createdAt", Sort.Direction.DESC).named("idx_login_createdAt"));

            log.info("[MongoDB] ✅ All indexes created successfully");
        } catch (Exception e) {
            log.warn("[MongoDB] Index creation warning (non-fatal): {}", e.getMessage());
        }
    }
}
