package com.appointmed.dto.slot;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class UpdateSlotRequest {
    private LocalDate slotDate;
    private LocalTime startTime;
    private LocalTime endTime;
    @Min(0) private Double price;
    @Min(1) @Max(100) private Integer capacity;
    private String notes;
    private String visibility;
    @Pattern(regexp = "AVAILABLE|BLOCKED")
    private String status;
}
