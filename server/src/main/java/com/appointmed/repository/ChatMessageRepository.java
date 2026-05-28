package com.appointmed.repository;
import com.appointmed.model.ChatMessage;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface ChatMessageRepository extends MongoRepository<ChatMessage, String> {
    List<ChatMessage> findByRoomIdOrderByCreatedAtDesc(String roomId);
    List<ChatMessage> findByRoomIdOrderByCreatedAtAsc(String roomId);
    long countByRoomIdAndReadFalseAndSenderIdNot(String roomId, String senderId);
}
