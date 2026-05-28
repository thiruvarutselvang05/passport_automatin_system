package com.appointmed.repository;
import com.appointmed.model.Provider;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ProviderRepository extends MongoRepository<Provider, String> {
    Optional<Provider> findByUserId(String userId);
    Optional<Provider> findByEmail(String email);
    List<Provider> findBySpecialization(String spec);
    List<Provider> findByApprovedAndStatus(boolean approved, String status);
    Page<Provider> findAll(Pageable p);
}
