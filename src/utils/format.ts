import { formatDate, formatNumber } from '@fun-design/utils'
import dayjs from 'dayjs'

/** 金额：千分位 + 两位小数，表格与汇总统一口径 */
export function money(value: number | string, decimals = 2): string {
  return formatNumber(value, { decimals, rounding: 'round' })
}

export function moneyPair(value: number | string): { int: string, dec: string } {
  const [int, dec = '00'] = money(value).split('.')
  return { int, dec }
}

export function dateTime(value: number | string | Date): string {
  return formatDate(value, 'YYYY-MM-DD HH:mm:ss')
}

export function dateOnly(value: number | string | Date): string {
  return dayjs(value).format('YYYY-MM-DD')
}

export function timeOnly(value: number | string | Date): string {
  return dayjs(value).format('HH:mm')
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

const CN_DIGITS = '零壹贰叁肆伍陆柒捌玖'
const CN_UNITS = ['', '拾', '佰', '仟']
const CN_BIG_UNITS = ['', '万', '亿', '兆']

function sectionToChinese(section: number): string {
  let str = ''
  let unitPos = 0
  let zero = true
  let rest = section
  while (rest > 0) {
    const digit = rest % 10
    if (digit === 0) {
      if (!zero) {
        zero = true
        str = `零${str}`
      }
    }
    else {
      zero = false
      str = `${CN_DIGITS[digit]}${CN_UNITS[unitPos]}${str}`
    }
    unitPos += 1
    rest = Math.floor(rest / 10)
  }
  return str
}

/** 人民币大写，用于发票价税合计 */
export function rmbUpper(value: number): string {
  const cents = Math.round(value * 100)
  const integer = Math.floor(cents / 100)
  const decimal = cents % 100

  const sections: number[] = []
  let rest = integer
  while (rest > 0) {
    sections.push(rest % 10000)
    rest = Math.floor(rest / 10000)
  }

  let intStr = ''
  for (let i = sections.length - 1; i >= 0; i--) {
    const section = sections[i]
    if (section === 0) {
      if (intStr && !intStr.endsWith('零'))
        intStr += '零'
      continue
    }
    if (intStr && section < 1000 && !intStr.endsWith('零'))
      intStr += '零'
    intStr += `${sectionToChinese(section)}${CN_BIG_UNITS[i]}`
  }
  intStr = intStr.replace(/零+$/, '') || '零'

  const jiao = Math.floor(decimal / 10)
  const fen = decimal % 10
  let out = `${intStr}元`
  if (jiao === 0 && fen === 0) {
    out += '整'
  }
  else {
    if (jiao > 0)
      out += `${CN_DIGITS[jiao]}角`
    else
      out += '零'
    if (fen > 0)
      out += `${CN_DIGITS[fen]}分`
  }
  return out
}
