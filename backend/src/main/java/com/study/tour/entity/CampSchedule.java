package com.study.tour.entity;

import com.study.tour.enums.CampScheduleStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "camp_schedule")
public class CampSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "camp_date", nullable = false, unique = true)
    private LocalDate campDate;

    @Column(name = "total_quota", nullable = false)
    private Integer totalQuota;

    @Column(name = "used_quota", nullable = false)
    private Integer usedQuota;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CampScheduleStatus status;

    @Version
    private Long version;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (usedQuota == null) {
            usedQuota = 0;
        }
        if (status == null) {
            status = CampScheduleStatus.OPEN;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public int getRemainingQuota() {
        return totalQuota - usedQuota;
    }

    public boolean isAvailable() {
        return CampScheduleStatus.OPEN.equals(status) && getRemainingQuota() > 0;
    }

    public boolean isLowStock() {
        return getRemainingQuota() <= totalQuota * 0.1;
    }
}
