package com.study.tour.service.impl;

import com.study.tour.dto.CampScheduleDTO;
import com.study.tour.entity.CampSchedule;
import com.study.tour.enums.CampScheduleStatus;
import com.study.tour.repository.CampScheduleRepository;
import com.study.tour.service.CampScheduleService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CampScheduleServiceImpl implements CampScheduleService {

    @Autowired
    private CampScheduleRepository campScheduleRepository;

    @Override
    public List<CampScheduleDTO> getAllSchedules() {
        return campScheduleRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CampScheduleDTO> getAvailableSchedules() {
        return campScheduleRepository.findAllAvailable().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CampScheduleDTO getScheduleByDate(LocalDate date) {
        return campScheduleRepository.findByCampDate(date)
                .map(this::convertToDTO)
                .orElse(null);
    }

    @Override
    @Transactional
    public CampScheduleDTO createSchedule(CampSchedule schedule) {
        if (campScheduleRepository.findByCampDate(schedule.getCampDate()).isPresent()) {
            throw new RuntimeException("该日期已存在排期");
        }
        schedule = campScheduleRepository.save(schedule);
        return convertToDTO(schedule);
    }

    @Override
    @Transactional
    public CampScheduleDTO updateSchedule(Long id, CampSchedule schedule) {
        CampSchedule existing = campScheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("排期不存在"));
        existing.setCampDate(schedule.getCampDate());
        existing.setTotalQuota(schedule.getTotalQuota());
        existing.setUsedQuota(schedule.getUsedQuota());
        existing.setStatus(schedule.getStatus());
        updateStatusAutomatically(existing);
        existing = campScheduleRepository.save(existing);
        return convertToDTO(existing);
    }

    @Override
    @Transactional
    public void deleteSchedule(Long id) {
        campScheduleRepository.deleteById(id);
    }

    @Override
    @Transactional
    public boolean deductQuota(LocalDate campDate) {
        CampSchedule schedule = campScheduleRepository.findByCampDateWithLock(campDate)
                .orElseThrow(() -> new RuntimeException("该日期没有排期: " + campDate));

        if (!CampScheduleStatus.OPEN.equals(schedule.getStatus())) {
            throw new RuntimeException("该排期状态为 " + schedule.getStatus() + "，不可报名");
        }

        int remaining = schedule.getRemainingQuota();
        if (remaining <= 0) {
            throw new RuntimeException("该日期名额已满，请选择其他日期");
        }

        schedule.setUsedQuota(schedule.getUsedQuota() + 1);
        updateStatusAutomatically(schedule);
        campScheduleRepository.save(schedule);
        return true;
    }

    @Override
    @Transactional
    public void refundQuota(LocalDate campDate) {
        CampSchedule schedule = campScheduleRepository.findByCampDateWithLock(campDate)
                .orElseThrow(() -> new RuntimeException("该日期没有排期: " + campDate));

        if (schedule.getUsedQuota() > 0) {
            schedule.setUsedQuota(schedule.getUsedQuota() - 1);
            updateStatusAutomatically(schedule);
            campScheduleRepository.save(schedule);
        }
    }

    private void updateStatusAutomatically(CampSchedule schedule) {
        int remaining = schedule.getRemainingQuota();
        if (remaining <= 0 && CampScheduleStatus.OPEN.equals(schedule.getStatus())) {
            schedule.setStatus(CampScheduleStatus.FULL);
        } else if (remaining > 0 && CampScheduleStatus.FULL.equals(schedule.getStatus())) {
            schedule.setStatus(CampScheduleStatus.OPEN);
        }
    }

    private CampScheduleDTO convertToDTO(CampSchedule schedule) {
        CampScheduleDTO dto = new CampScheduleDTO();
        BeanUtils.copyProperties(schedule, dto);
        dto.setRemainingQuota(schedule.getRemainingQuota());
        dto.setStatus(schedule.getStatus().name());
        dto.setStockStatus(determineStockStatus(schedule));
        return dto;
    }

    private String determineStockStatus(CampSchedule schedule) {
        if (!CampScheduleStatus.OPEN.equals(schedule.getStatus())) {
            return "FULL";
        }
        if (schedule.getRemainingQuota() <= 0) {
            return "FULL";
        }
        if (schedule.isLowStock()) {
            return "LOW";
        }
        return "AVAILABLE";
    }
}
