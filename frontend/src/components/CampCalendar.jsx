import { useState, useEffect } from 'react'
import { Calendar, Badge, Tooltip, Tag } from 'antd'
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
      return { status: 'NONE', remaining: 0, total: 0 }
    }
    return {
      status: schedule.stockStatus,
      remaining: schedule.remainingQuota,
      total: schedule.totalQuota,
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
    const { status, remaining, total } = getCellStatus(date)
    const isCamp = isCampDay(date)
    const isPast = dayjs(date).isBefore(dayjs(), 'day')

    if (!isCamp) {
      return null
    }

    const color = isPast ? '#bfbfbf' : getStatusColor(status)
    const text = isPast ? '已开营' : getStatusText(status)
    const showRemaining = isCamp && !isPast && status !== 'NONE'

    return (
      <Tooltip
        title={
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '4px', fontWeight: 'bold' }}>
              {dayjs(date).format('YYYY年MM月DD日')} 开营
            </div>
            {isPast ? (
              <div style={{ color: '#bfbfbf' }}>已开营，不可报名</div>
            ) : (
              <>
                <div style={{ color }}>{text}</div>
                <div style={{ marginTop: '4px' }}>
                  余位：<span style={{ fontWeight: 'bold', color }}>{remaining}</span> / {total}
                </div>
              </>
            )}
          </div>
        }
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: `${color}15`,
            borderRadius: '4px',
            border: `2px solid ${color}`,
          }}
        >
          <Badge
            color={color}
            text={
              <span style={{ fontSize: '12px', fontWeight: status === 'LOW' ? 'bold' : 'normal' }}>
                {text}
              </span>
            }
            style={{ marginBottom: '2px' }}
          />
          {showRemaining && (
            <div style={{ fontSize: '11px', color: '#666' }}>
              余 {remaining} 位
            </div>
          )}
        </div>
      </Tooltip>
    )
  }

  const disabledDate = (current) => {
    if (!current) return false
    const { status } = getCellStatus(current)
    const isPast = current.isBefore(dayjs(), 'day')
    const isCamp = isCampDay(current)
    return !isCamp || isPast || status === 'FULL' || status === 'NONE'
  }

  const onSelect = (date) => {
    if (disabled) return
    if (disabledDate(date)) return
    onChange && onChange(date)
  }

  const headerRender = () => {
    return (
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <div style={{ marginBottom: '8px' }}>
          <Tag color="green">● 可报名</Tag>
          <Tag color="orange">● 余量≤10% 预警</Tag>
          <Tag color="default">● 已满员</Tag>
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          点击标注为"可报名"的日期选择开营时间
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
        style={{ border: '1px solid #f0f0f0', borderRadius: '8px', padding: '12px' }}
      />
    </div>
  )
}

export default CampCalendar
