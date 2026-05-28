package com.appointmed.repository;
import com.appointmed.model.Favourite;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface FavouriteRepository extends MongoRepository<Favourite, String> {
    List<Favourite> findByUserId(String userId);
    Optional<Favourite> findByUserIdAndProviderId(String userId, String providerId);
    boolean existsByUserIdAndProviderId(String userId, String providerId);
    void deleteByUserIdAndProviderId(String userId, String providerId);
}
