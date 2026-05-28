package com.appointmed.repository;
import com.appointmed.model.Waitlist;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface WaitlistRepository extends MongoRepository<Waitlist, String> {
    List<Waitlist> findByUserId(String userId);
    List<Waitlist> findByProviderIdAndStatus(String providerId, String status);
    long countByProviderIdAndStatus(String providerId, String status);
    List<Waitlist> findByUserIdOrderByCreatedAtDesc(String userId);
}
