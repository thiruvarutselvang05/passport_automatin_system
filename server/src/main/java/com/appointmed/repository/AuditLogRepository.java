package com.appointmed.repository;
import com.appointmed.model.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface AuditLogRepository extends MongoRepository<AuditLog, String> {
    Page<AuditLog> findByAction(String action, Pageable pageable);
    List<AuditLog> findByActorIdOrderByCreatedAtDesc(String actorId);
    Page<AuditLog> findAll(Pageable pageable);
}
