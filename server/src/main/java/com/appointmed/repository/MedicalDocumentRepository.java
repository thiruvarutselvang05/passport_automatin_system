package com.appointmed.repository;
import com.appointmed.model.MedicalDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface MedicalDocumentRepository extends MongoRepository<MedicalDocument, String> {
    List<MedicalDocument> findByUserId(String userId);
    List<MedicalDocument> findByUserIdAndType(String userId, String type);
}
