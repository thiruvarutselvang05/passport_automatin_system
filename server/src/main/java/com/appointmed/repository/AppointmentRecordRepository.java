package com.appointmed.repository;

import com.appointmed.enums.AppointmentStatus;
import com.appointmed.model.AppointmentRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * AppointmentRecordRepository — all queries for appointments_v2 collection.
 */
@Repository
public interface AppointmentRecordRepository extends MongoRepository<AppointmentRecord, String> {

    Optional<AppointmentRecord> findByBookingReference(String bookingReference);

    // ── User-facing ───────────────────────────────────────────────────────
    List<AppointmentRecord> findByUserIdOrderByCreatedAtDesc(String userId);

    List<AppointmentRecord> findByUserIdAndStatus(String userId, AppointmentStatus status);

    Optional<AppointmentRecord> findByUserIdAndSlotId(String userId, String slotId);

    boolean existsByUserIdAndSlotIdAndStatusNot(String userId, String slotId,
                                                AppointmentStatus status);

    // ── Provider-facing ───────────────────────────────────────────────────
    List<AppointmentRecord> findByProviderIdOrderByAppointmentDateAscStartTimeAsc(
            String providerId);

    List<AppointmentRecord> findByProviderIdAndStatus(String providerId,
                                                      AppointmentStatus status);

    List<AppointmentRecord> findByProviderIdAndAppointmentDate(String providerId,
                                                               LocalDate date);

    // ── Slot-based ────────────────────────────────────────────────────────
    Optional<AppointmentRecord> findBySlotIdAndStatusNot(String slotId,
                                                         AppointmentStatus status);

    boolean existsBySlotIdAndStatusNot(String slotId, AppointmentStatus status);

    // ── Admin / pagination ────────────────────────────────────────────────
    Page<AppointmentRecord> findAll(Pageable pageable);

    Page<AppointmentRecord> findByStatus(AppointmentStatus status, Pageable pageable);

    Page<AppointmentRecord> findByProviderId(String providerId, Pageable pageable);

    Page<AppointmentRecord> findByUserId(String userId, Pageable pageable);

    Page<AppointmentRecord> findByAppointmentDate(LocalDate date, Pageable pageable);

    @Query("{ 'providerId': ?0, 'appointmentDate': ?1 }")
    Page<AppointmentRecord> findByProviderIdAndDate(String providerId, LocalDate date,
                                                    Pageable pageable);

    // ── Stats ─────────────────────────────────────────────────────────────
    long countByStatus(AppointmentStatus status);

    long countByProviderId(String providerId);

    long countByUserId(String userId);
}
