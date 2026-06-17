package com.study.tour.controller;

import com.study.tour.common.Result;
import com.study.tour.dto.CampScheduleDTO;
import com.study.tour.entity.CampSchedule;
import com.study.tour.service.CampScheduleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/camp-schedules")
@Tag(name = "开营排期管理", description = "开营排期相关接口")
@CrossOrigin(origins = "*")
public class CampScheduleController {

    @Autowired
    private CampScheduleService campScheduleService;

    @GetMapping
    @Operation(summary = "获取所有排期")
    public Result<List<CampScheduleDTO>> getAllSchedules() {
        return Result.success(campScheduleService.getAllSchedules());
    }

    @GetMapping("/available")
    @Operation(summary = "获取所有可报名排期")
    public Result<List<CampScheduleDTO>> getAvailableSchedules() {
        return Result.success(campScheduleService.getAvailableSchedules());
    }

    @GetMapping("/date/{date}")
    @Operation(summary = "根据日期获取排期")
    public Result<CampScheduleDTO> getScheduleByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return Result.success(campScheduleService.getScheduleByDate(date));
    }

    @PostMapping
    @Operation(summary = "创建排期")
    public Result<CampScheduleDTO> createSchedule(@RequestBody CampSchedule schedule) {
        return Result.success(campScheduleService.createSchedule(schedule));
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新排期")
    public Result<CampScheduleDTO> updateSchedule(
            @PathVariable Long id,
            @RequestBody CampSchedule schedule) {
        return Result.success(campScheduleService.updateSchedule(id, schedule));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除排期")
    public Result<Void> deleteSchedule(@PathVariable Long id) {
        campScheduleService.deleteSchedule(id);
        return Result.success();
    }
}
