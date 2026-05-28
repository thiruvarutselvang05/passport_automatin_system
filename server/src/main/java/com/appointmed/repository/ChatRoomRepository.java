package com.appointmed.repository;
import com.appointmed.model.ChatRoom;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ChatRoomRepository extends MongoRepository<ChatRoom, String> {
    @Query("{ 'participants': ?0 }")
    List<ChatRoom> findByParticipant(String userId);
    
    @Query("{ 'participants': { $all: [?0, ?1] } }")
    Optional<ChatRoom> findByParticipantsContainingAndParticipantsContaining(String a, String b);
}
