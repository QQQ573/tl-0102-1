package com.study.tour.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class CampScheduleDTO {
    private Long id;
    private LocalDate campDate;
    private Integer totalQuota;
    private Integer usedQuota;
    private Integer remainingQuota;
    private String status;
    private String stockStatus;
}
