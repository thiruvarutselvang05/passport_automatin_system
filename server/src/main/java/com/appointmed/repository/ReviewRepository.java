package com.appointmed.repository;
import com.appointmed.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByProviderId(String providerId);
    List<Review> findByUserId(String userId);
    Page<Review> findByProviderId(String providerId, Pageable p);
    boolean existsByUserIdAndAppointmentId(String userId, String appointmentId);
}
