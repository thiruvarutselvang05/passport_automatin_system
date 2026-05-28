package com.appointmed.repository;

import com.appointmed.model.Slot;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * MongoDB repository for Slot documents.
 * Collection: slots
 *
 * Supports all mandatory slot queries:
 *  - Find available slots (GET /api/slots)
 *  - Find by provider (provider slot management)
 *  - Find upcoming slots (scheduler)
 */
@Repository
public interface SlotRepository extends MongoRepository<Slot, String> {

    // Find all slots by provider ID
    List<Slot> findByProviderId(String providerId);

    // Find slots by provider and status
    List<Slot> findByProviderIdAndStatus(String providerId, String status);

    // Find all available slots starting after a given time
    @Query("{ 'status': 'AVAILABLE', 'startTime': { $gt: ?0 } }")
    List<Slot> findAvailableSlotsAfter(LocalDateTime after);

    // Find slots within a date range
    @Query("{ 'startTime': { $gte: ?0, $lte: ?1 } }")
    List<Slot> findByStartTimeBetween(LocalDateTime from, LocalDateTime to);

    // Find all available slots for a provider after now
    @Query("{ 'providerId': ?0, 'status': 'AVAILABLE', 'startTime': { $gt: ?1 } }")
    List<Slot> findAvailableByProviderIdAfter(String providerId, LocalDateTime after);

    // Find slots that should be expired (past end time, still AVAILABLE)
    @Query("{ 'status': 'AVAILABLE', 'endTime': { $lt: ?0 } }")
    List<Slot> findExpirable(LocalDateTime now);

    // Count available slots for a provider
    long countByProviderIdAndStatus(String providerId, String status);

    // Delete all slots by provider (admin action)
    void deleteByProviderId(String providerId);
}
