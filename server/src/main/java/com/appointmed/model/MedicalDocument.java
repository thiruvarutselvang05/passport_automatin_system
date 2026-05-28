package com.appointmed.model;
import lombok.*;
import org.springframework.data.annotation.*;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "medical_documents")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MedicalDocument {
    @Id private String id;
    private String userId;
    private String name;
    private String type;   // Lab Report | Prescription | Scan/X-Ray | Vaccination | Insurance | Other
    private String url;
    private String notes;
    private long fileSize;
    private String mimeType;
    @CreatedDate private LocalDateTime createdAt;
}
