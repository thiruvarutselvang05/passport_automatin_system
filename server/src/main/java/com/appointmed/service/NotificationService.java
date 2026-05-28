package com.appointmed.service;

import com.appointmed.model.Notification;
import com.appointmed.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notifRepo;
    private final SimpMessagingTemplate  messagingTemplate;

    public Notification create(String userId, String type, String title, String message, String refId) {
        Notification n = Notification.builder()
                .userId(userId).type(type).title(title).message(message)
                .read(false).referenceId(refId).build();
        Notification saved = notifRepo.save(n);
        try {
            messagingTemplate.convertAndSendToUser(userId, "/queue/notifications",
                    Map.of("title", title, "message", message, "type", type, "id", saved.getId()));
        } catch (Exception e) {
            log.debug("[Notification] WebSocket push skipped for {}: {}", userId, e.getMessage());
        }
        return saved;
    }

    public List<Notification> getUserNotifications(String userId) {
        return notifRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void markRead(String id) {
        notifRepo.findById(id).ifPresent(n -> { n.setRead(true); notifRepo.save(n); });
    }

    public void markAllRead(String userId) {
        List<Notification> unread = notifRepo.findByUserIdAndRead(userId, false);
        unread.forEach(n -> n.setRead(true));
        notifRepo.saveAll(unread);
    }

    public void broadcast(String title, String message) {
        try {
            messagingTemplate.convertAndSend("/topic/announcements",
                    Map.of("title", title, "message", message, "type", "SYSTEM"));
        } catch (Exception e) {
            log.debug("[Broadcast] WebSocket unavailable: {}", e.getMessage());
        }
    }

    public long getUnreadCount(String userId) {
        return notifRepo.countByUserIdAndRead(userId, false);
    }

    /** Overload: markRead with userId ownership check */
    public void markRead(String id, String userId) {
        notifRepo.findById(id).ifPresent(n -> {
            if (userId.equals(n.getUserId())) { n.setRead(true); notifRepo.save(n); }
        });
    }

    /** Paginated notifications */
    public Page<Notification> getUserNotifications(String userId, Pageable pageable) {
        return notifRepo.findByUserId(userId, pageable);
    }
}
