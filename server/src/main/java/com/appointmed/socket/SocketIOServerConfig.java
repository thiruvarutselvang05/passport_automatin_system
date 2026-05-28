package com.appointmed.socket;

import com.corundumstudio.socketio.*;
import com.corundumstudio.socketio.listener.ConnectListener;
import com.corundumstudio.socketio.listener.DisconnectListener;
import com.appointmed.repository.*;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Real Socket.IO server (netty-socketio).
 * FIX: Runs on dedicated port (socketio.port=9092), NOT on server.port=8080.
 * Previously caused "Address already in use" crash at startup.
 *
 * Client connects to: http://localhost:9092
 */
@Component
@RequiredArgsConstructor
@Slf4j
@SuppressWarnings("unchecked")
public class SocketIOServerConfig {

    private final AppointmentRepository appointmentRepo;
    private final UserRepository        userRepo;

    @Value("${socketio.port:9092}")
    private int socketioPort;

    @Value("${socketio.origin:http://localhost:3000}")
    private String socketioOrigin;

    private SocketIOServer socketServer;
    private final Map<String, Set<UUID>> slotViewers = new HashMap<>();

    @PostConstruct
    public void startSocketServer() {
        try {
            Configuration config = new Configuration();
            config.setHostname("0.0.0.0");
            config.setPort(socketioPort);
            config.setOrigin(socketioOrigin);
            config.setAuthorizationListener(data -> AuthorizationResult.SUCCESSFUL_AUTHORIZATION);

            socketServer = new SocketIOServer(config);

            socketServer.addConnectListener((ConnectListener) client ->
                log.debug("Socket.IO client connected: {}", client.getSessionId()));

            socketServer.addDisconnectListener((DisconnectListener) client -> {
                slotViewers.values().forEach(s -> s.remove(client.getSessionId()));
                log.debug("Socket.IO client disconnected: {}", client.getSessionId());
            });

            socketServer.addEventListener("chat:join", Map.class, (client, data, ack) -> {
                String roomId = (String) data.get("roomId");
                if (roomId != null) client.joinRoom(roomId);
            });

            socketServer.addEventListener("chat:typing", Map.class, (client, data, ack) ->
                socketServer.getRoomOperations((String) data.get("roomId"))
                    .sendEvent("chat:typing", Map.of(
                        "roomId",   data.getOrDefault("roomId",   ""),
                        "userId",   data.getOrDefault("userId",   ""),
                        "isTyping", data.getOrDefault("isTyping", true))));

            socketServer.addEventListener("chat:reaction", Map.class, (client, data, ack) ->
                socketServer.getRoomOperations((String) data.get("roomId"))
                    .sendEvent("chat:reaction", data));

            socketServer.addEventListener("slot:view", Map.class, (client, data, ack) -> {
                String slotId = (String) data.get("slotId");
                if (slotId != null) {
                    slotViewers.computeIfAbsent(slotId, k -> new HashSet<>()).add(client.getSessionId());
                    socketServer.getBroadcastOperations()
                        .sendEvent("slot:viewers", Map.of("slotId", slotId,
                            "count", slotViewers.get(slotId).size()));
                }
            });

            socketServer.addEventListener("slot:leave", Map.class, (client, data, ack) -> {
                String slotId = (String) data.get("slotId");
                if (slotId != null && slotViewers.containsKey(slotId)) {
                    slotViewers.get(slotId).remove(client.getSessionId());
                    socketServer.getBroadcastOperations()
                        .sendEvent("slot:viewers", Map.of("slotId", slotId,
                            "count", slotViewers.get(slotId).size()));
                }
            });

            socketServer.start();
            log.info("Socket.IO server started on port {}", socketioPort);

        } catch (Exception e) {
            log.error("Socket.IO failed to start (non-fatal, REST still works): {}", e.getMessage());
        }
    }

    @PreDestroy
    public void stopSocketServer() {
        if (socketServer != null) { socketServer.stop(); }
    }

    @Scheduled(fixedDelay = 10_000)
    public void broadcastActivity() {
        if (socketServer == null) return;
        try {
            socketServer.getBroadcastOperations().sendEvent("activity", Map.of(
                "type",                  "STATS",
                "confirmedAppointments", appointmentRepo.countByStatus("CONFIRMED"),
                "pendingAppointments",   appointmentRepo.countByStatus("PENDING"),
                "activeUsers",           userRepo.countByRole("USER"),
                "timestamp",             LocalDateTime.now().toString()
            ));
        } catch (Exception ignored) {}
    }

    public void broadcast(String event, Object data) {
        if (socketServer == null) return;
        try { socketServer.getBroadcastOperations().sendEvent(event, data); }
        catch (Exception ignored) {}
    }

    public SocketIOServer getServer() { return socketServer; }
}
