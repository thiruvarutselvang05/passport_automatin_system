package com.appointmed.repository;
import com.appointmed.model.Penalty;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface PenaltyRepository extends MongoRepository<Penalty, String> {
    List<Penalty> findByUserId(String userId);
    List<Penalty> findByUserIdAndStatus(String userId, String status);
}
