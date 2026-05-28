package com.appointmed.repository;
import com.appointmed.model.Subscription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;
@Repository
public interface SubscriptionRepository extends MongoRepository<Subscription, String> {
    Optional<Subscription> findFirstByUserIdAndStatus(String userId, String status);
    List<Subscription> findByUserId(String userId);
}
