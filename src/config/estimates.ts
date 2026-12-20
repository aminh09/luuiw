import type { ServiceGroup } from '../types'

const estimates: Record<ServiceGroup, readonly [min: number, max: number, days: number]> = {
  'Học thuật': [200, 500, 4],
  'Trình bày': [120, 300, 3],
  'Dữ liệu': [250, 600, 5],
  'Lập trình': [250, 600, 5],
  'Mô hình hệ thống': [200, 450, 3],
  'Nghề nghiệp': [120, 300, 3],
  'Ôn tập': [150, 350, 4],
}

export function getEstimate(
  group: ServiceGroup,
  complexity: 'basic' | 'standard' | 'advanced' = 'standard',
  urgency: 'normal' | 'rush' = 'normal',
) {
  let [min, max, days] = estimates[group]

  if (complexity === 'basic') {
    min = Math.round(min * 0.8)
    max = Math.round(max * 0.8)
    days = Math.max(2, days - 1)
  } else if (complexity === 'advanced') {
    min = Math.round(min * 1.5)
    max = Math.round(max * 1.6)
    days += 2
  }

  if (urgency === 'rush') {
    min = Math.round(min * 1.3)
    max = Math.round(max * 1.35)
    days = Math.max(1, Math.round(days / 2))
  }

  return { priceRange: `${min}.000đ – ${max}.000đ`, days }
}
