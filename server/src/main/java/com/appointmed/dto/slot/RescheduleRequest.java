package com.appointmed.dto.slot;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RescheduleRequest {
    @NotBlank(message = "New slot ID is required")
    private String newSlotId;
    @Size(max = 500) private String reason;
}
