package com.appointmed.repository;
import com.appointmed.model.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface PaymentRepository extends MongoRepository<Payment, String> {
    Optional<Payment> findByAppointmentId(String appointmentId);
    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
    List<Payment> findByUserId(String userId);
    List<Payment> findByProviderId(String providerId);
    List<Payment> findByUserIdOrderByCreatedAtDesc(String userId);
    Page<Payment> findByUserId(String userId, Pageable p);
    List<Payment> findByStatus(String status);
}
