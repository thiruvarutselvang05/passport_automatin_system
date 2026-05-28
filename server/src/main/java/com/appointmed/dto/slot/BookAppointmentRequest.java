package com.appointmed.dto.slot;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BookAppointmentRequest {
    @NotBlank(message = "Slot ID is required")
    private String slotId;
    @Size(max = 1000) private String reason;
}
