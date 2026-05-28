package com.appointmed.repository;
import com.appointmed.model.Appointment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
@Repository
public interface AppointmentRepository extends MongoRepository<Appointment, String> {
    List<Appointment> findByUserId(String userId);
    List<Appointment> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Appointment> findByProviderId(String providerId);
    List<Appointment> findByUserIdAndStatus(String userId, String status);
    List<Appointment> findByProviderIdAndStatus(String providerId, String status);
    List<Appointment> findByStatusAndStartTimeBefore(String status, LocalDateTime time);
    List<Appointment> findByStatusAndStartTimeBetween(String status, LocalDateTime from, LocalDateTime to);
    Page<Appointment> findAll(Pageable pageable);
    @Query("{'recurringGroupId': ?0}")
    List<Appointment> findByRecurringGroupId(String groupId);
    long countByStatus(String status);
}
