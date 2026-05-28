package com.appointmed.repository;

import com.appointmed.enums.SlotStatus;
import com.appointmed.model.AppointmentSlot;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * AppointmentSlotRepository — all queries for the appointment_slots collection.
 */
@Repository
public interface AppointmentSlotRepository extends MongoRepository<AppointmentSlot, String> {

    // ── Provider ownership ───────────────────────────────────────────────
    List<AppointmentSlot> findByProviderId(String providerId);

    List<AppointmentSlot> findByProviderIdOrderBySlotDateAscStartTimeAsc(String providerId);

    List<AppointmentSlot> findByProviderIdAndStatus(String providerId, SlotStatus status);

    long countByProviderIdAndStatus(String providerId, SlotStatus status);

    void deleteByProviderId(String providerId);

    // ── Available slot queries (USER — browse) ────────────────────────────
    List<AppointmentSlot> findByStatus(SlotStatus status);

    @Query("{ 'status': 'AVAILABLE', 'startDateTime': { $gt: ?0 } }")
    List<AppointmentSlot> findAvailableAfter(LocalDateTime now);

    @Query("{ 'status': 'AVAILABLE', 'slotDate': ?0 }")
    List<AppointmentSlot> findAvailableByDate(LocalDate date);

    @Query("{ 'status': 'AVAILABLE', 'providerId': ?0 }")
    List<AppointmentSlot> findAvailableByProvider(String providerId);

    @Query("{ 'status': 'AVAILABLE', 'specialization': { $regex: ?0, $options: 'i' } }")
    List<AppointmentSlot> findAvailableBySpecialization(String specialization);

    @Query("{ 'status': 'AVAILABLE', 'slotDate': ?0, 'providerId': ?1 }")
    List<AppointmentSlot> findAvailableByDateAndProvider(LocalDate date, String providerId);

    // ── Overlap detection (PROVIDER — prevent double slot) ───────────────
    /**
     * Finds any slot owned by this provider whose time window overlaps
     * [newStart, newEnd) and is not CANCELLED or EXPIRED.
     */
    @Query("{ 'providerId': ?0, " +
           "'status': { $nin: ['CANCELLED', 'EXPIRED'] }, " +
           "'startDateTime': { $lt: ?2 }, " +
           "'endDateTime':   { $gt: ?1 } }")
    List<AppointmentSlot> findOverlapping(String providerId,
                                          LocalDateTime newStart,
                                          LocalDateTime newEnd);

    /**
     * Same as above but excludes the slot being updated (for edit operations).
     */
    @Query("{ 'providerId': ?0, " +
           "'_id': { $ne: ?1 }, " +
           "'status': { $nin: ['CANCELLED', 'EXPIRED'] }, " +
           "'startDateTime': { $lt: ?3 }, " +
           "'endDateTime':   { $gt: ?2 } }")
    List<AppointmentSlot> findOverlappingExcluding(String providerId,
                                                   String excludeSlotId,
                                                   LocalDateTime newStart,
                                                   LocalDateTime newEnd);

    // ── Admin / pagination ────────────────────────────────────────────────
    Page<AppointmentSlot> findAll(Pageable pageable);

    Page<AppointmentSlot> findByProviderId(String providerId, Pageable pageable);

    Page<AppointmentSlot> findByStatus(SlotStatus status, Pageable pageable);

    Page<AppointmentSlot> findBySlotDate(LocalDate date, Pageable pageable);

    // ── Scheduler — expire stale slots ───────────────────────────────────
    @Query("{ 'status': 'AVAILABLE', 'endDateTime': { $lt: ?0 } }")
    List<AppointmentSlot> findExpirable(LocalDateTime now);
}
