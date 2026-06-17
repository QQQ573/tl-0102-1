package com.study.tour.repository;

import com.study.tour.entity.CampSchedule;
import com.study.tour.enums.CampScheduleStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CampScheduleRepository extends JpaRepository<CampSchedule, Long> {

    Optional<CampSchedule> findByCampDate(LocalDate campDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM CampSchedule c WHERE c.campDate = :campDate")
    Optional<CampSchedule> findByCampDateWithLock(@Param("campDate") LocalDate campDate);

    List<CampSchedule> findByStatusIn(List<CampScheduleStatus> statuses);

    @Query("SELECT c FROM CampSchedule c WHERE c.campDate >= :startDate AND c.campDate <= :endDate")
    List<CampSchedule> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT c FROM CampSchedule c WHERE c.status = 'OPEN' AND c.usedQuota < c.totalQuota")
    List<CampSchedule> findAllAvailable();
}
