package com.appointmed.repository;
import com.appointmed.model.LoginHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface LoginHistoryRepository extends MongoRepository<LoginHistory, String> {
    List<LoginHistory> findTop10ByUserIdOrderByCreatedAtDesc(String userId);
    List<LoginHistory> findByUserIdOrderByCreatedAtDesc(String userId);
}
