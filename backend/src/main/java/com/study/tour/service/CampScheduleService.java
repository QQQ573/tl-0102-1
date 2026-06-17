package com.study.tour.service;

import com.study.tour.dto.CampScheduleDTO;
import com.study.tour.entity.CampSchedule;

import java.time.LocalDate;
import java.util.List;

public interface CampScheduleService {

    List<CampScheduleDTO> getAllSchedules();

    List<CampScheduleDTO> getAvailableSchedules();

    CampScheduleDTO getScheduleByDate(LocalDate date);

    CampScheduleDTO createSchedule(CampSchedule schedule);

    CampScheduleDTO updateSchedule(Long id, CampSchedule schedule);

    void deleteSchedule(Long id);

    boolean deductQuota(LocalDate campDate);

    void refundQuota(LocalDate campDate);
}
