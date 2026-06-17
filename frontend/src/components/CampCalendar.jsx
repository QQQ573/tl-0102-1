import { useState, useEffect } from 'react'
import { Calendar, Badge, Tooltip, Tag, message } from 'antd'
import dayjs from 'dayjs'
import { campScheduleApi } from '../services/api'

function CampCalendar({ value, onChange, disabled }) {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchSchedules()
  }, [])

  const fetchSchedules = async () => {
    setLoading(true)
    try {
      const data = await campScheduleApi.getAllSchedules()
      setSchedules(data || [])
    } catch (e) {
      console.error('获取排期失败:', e)
    } finally {
      setLoading(false)
    }
  }

  const getScheduleByDate = (date) => {
    return schedules.find(
      (s) => dayjs(s.campDate).format('YYYY-MM-DD') === dayjs(date).format('YYYY-MM-DD')
    )
  }

  const getCellStatus = (date) => {
    const schedule = getScheduleByDate(date)
    if (!schedule) {
      return { 
        status: 'NONE', 
        remaining: 0, 
        total: 0, 
        used: 0,
        schedule: null
      }
    }
    return {
      status: schedule.stockStatus,
      remaining: schedule.remainingQuota,
      total: schedule.totalQuota,
      used: schedule.usedQuota,
      schedule: schedule
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return '#52c41a'
      case 'LOW':
        return '#fa8c16'
      case 'FULL':
        return '#bfbfbf'
      default:
        return 'transparent'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return '可报名'
      case 'LOW':
        return '即将满员'
      case 'FULL':
        return '已满员'
      default:
        return '非开营日'
    }
  }

  const isCampDay = (date) => {
    return schedules.some(
      (s) => dayjs(s.campDate).format('YYYY-MM-DD') === dayjs(date).format('YYYY-MM-DD')
    )
  }

  const dateCellRender = (date) => {
    const { status, remaining, total, used } = getCellStatus(date)
    const isCamp = isCampDay(date)
    const isPast = dayjs(date).isBefore(dayjs(), 'day')

    if (!isCamp) {
      return null
    }

    const isSelectable = !isPast && (status === 'AVAILABLE' || status === 'LOW')
    const color = isPast ? '#bfbfbf' : getStatusColor(status)
    const text = isPast ? '已开营' : getStatusText(status)
    const cursorStyle = isSelectable && !disabled ? 'pointer' : 'not-allowed'

    return (
      <Tooltip
        title={
          <div style={{ textAlign: 'left', minWidth: '180px' }}>
            <div style={{ marginBottom: '8px', fontWeight: 'bold', fontSize: '14px' }}>
              📅 {dayjs(date).format('YYYY年MM月DD日')} 开营
            </div>
            {isPast ? (
              <div style={{ color: '#bfbfbf' }}>已开营，不可报名</div>
            ) : (
              <>
                <div style={{ marginBottom: '4px' }}>
                  <span style={{ display: 'inline-block', width: '70px' }}>状态：</span>
                  <span style={{ color, fontWeight: 'bold' }}>{text}</span>
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <span style={{ display: 'inline-block', width: '70px' }}>总名额：</span>
                  <span>{total} 人</span>
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <span style={{ display: 'inline-block', width: '70px' }}>已报名：</span>
                  <span>{used} 人</span>
                </div>
                <div style={{ marginBottom: '4px' }}>
                  <span style={{ display: 'inline-block', width: '70px' }}>剩余名额：</span>
                  <span style={{ color, fontWeight: 'bold' }}>{remaining} 人</span>
                </div>
                <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #f0f0f0' }}>
                  {isSelectable ? (
                    <span style={{ color: '#52c41a' }}>✓ 可点击选择此日期</span>
                  ) : (
                    <span style={{ color: '#ff4d4f' }}>✗ 此日期不可选择</span>
                  )}
                </div>
              </>
            )}
          </div>
        }
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px 2px',
            backgroundColor: `${color}12`,
            borderRadius: '6px',
            border: `2px solid ${color}`,
            cursor: cursorStyle,
            opacity: isSelectable ? 1 : 0.85,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (isSelectable && !disabled) {
              e.currentTarget.style.transform = 'scale(1.05)'
              e.currentTarget.style.boxShadow = `0 2px 8px ${color}40`
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          <div style={{ marginBottom: '2px', lineHeight: '1.2' }}>
            <Badge
              color={color}
              text={
                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: status === 'LOW' ? 'bold' : '500',
                    color: color
                  }}
                >
                  {text}
                </span>
              }
            />
          </div>
          <div style={{ fontSize: '11px', color: '#666', lineHeight: '1.2', marginTop: '1px' }}>
            已报 {used}/{total}
          </div>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color, lineHeight: '1.3', marginTop: '1px' }}>
            余 {remaining}
          </div>
        </div>
      </Tooltip>
    )
  }

  const disabledDate = (current) => {
    if (!current) return true
    const isCamp = isCampDay(current)
    return !isCamp
  }

  const isDateSelectable = (date) => {
    if (!date) return false
    const { status } = getCellStatus(date)
    const isPast = dayjs(date).isBefore(dayjs(), 'day')
    const isCamp = isCampDay(date)
    
    if (!isCamp) return false
    if (isPast) return false
    if (status === 'FULL') return false
    if (status === 'NONE') return false
    
    return true
  }

  const onSelect = (date) => {
    if (disabled) return
    if (!isDateSelectable(date)) {
      const { status } = getCellStatus(date)
      const isPast = dayjs(date).isBefore(dayjs(), 'day')
      if (isPast) {
        message.info('该日期已开营，不可选择')
      } else if (status === 'FULL') {
        message.warning('该日期名额已满，请选择其他日期')
      }
      return
    }
    onChange && onChange(date)
  }

  const headerRender = () => {
    return (
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{ marginBottom: '10px', fontSize: '14px', fontWeight: '500' }}>
          🎯 暑期开营排期（每期 120 人）
        </div>
        <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Tag color="green" style={{ margin: 0, fontSize: '12px' }}>
            <span style={{ marginRight: '4px' }}>●</span>可报名
          </Tag>
          <Tag color="orange" style={{ margin: 0, fontSize: '12px' }}>
            <span style={{ marginRight: '4px' }}>●</span>余量≤10% 预警
          </Tag>
          <Tag color="default" style={{ margin: 0, fontSize: '12px' }}>
            <span style={{ marginRight: '4px' }}>●</span>已满员/已开营
          </Tag>
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          绿色和橙色日期可点击选择，鼠标悬停查看详情
        </div>
      </div>
    )
  }

  return (
    <div className="camp-calendar">
      {headerRender()}
      <Calendar
        value={value}
        onSelect={onSelect}
        disabledDate={disabledDate}
        dateCellRender={dateCellRender}
        fullscreen={false}
        style={{ 
          border: '1px solid #f0f0f0', 
          borderRadius: '8px', 
          padding: '16px',
          backgroundColor: '#fff'
        }}
      />
      <style>{`
        .camp-calendar .ant-picker-calendar-date {
          padding: 4px !important;
        }
        .camp-calendar .ant-picker-calendar-date-content {
          height: auto !important;
          min-height: 80px;
          display: flex;
          align-items: stretch;
        }
        .camp-calendar .ant-picker-calendar-date-value {
          font-weight: 500;
          margin-bottom: 4px;
        }
        .camp-calendar .ant-picker-calendar-date-disabled {
          cursor: not-allowed !important;
          pointer-events: auto !important;
          opacity: 1 !important;
        }
        .camp-calendar .ant-picker-calendar-date-disabled .ant-picker-calendar-date-content {
          pointer-events: auto !important;
        }
        .camp-calendar .ant-picker-calendar-date-disabled .ant-picker-calendar-date-content > div {
          cursor: not-allowed !important;
          pointer-events: auto !important;
        }
        .camp-calendar .ant-picker-calendar-date-selected {
          background-color: #e6f7ff !important;
        }
        .camp-calendar .ant-picker-calendar-date-selected .ant-picker-calendar-date-content > div {
          box-shadow: 0 0 0 2px #1890ff !important;
        }
        .camp-calendar .ant-picker-calendar-date-today .ant-picker-calendar-date-value {
          color: #1890ff !important;
        }
      `}</style>
    </div>
  )
}

export default CampCalendar
