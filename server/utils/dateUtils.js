const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseDateParts(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return { year, month, day };
}

function isValidDateStr(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const { year, month, day } = parseDateParts(dateStr);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

function formatUtcDate(utcDate) {
  const year = utcDate.getUTCFullYear();
  const month = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateStr() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekday(dateStr) {
  const { year, month, day } = parseDateParts(dateStr);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function addDays(dateStr, deltaDays) {
  const { year, month, day } = parseDateParts(dateStr);
  const utcDate = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return formatUtcDate(utcDate);
}

function getDateRange(startDateStr, endDateStr) {
  const dates = [];
  let cursor = startDateStr;
  while (cursor <= endDateStr) {
    dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}

function getMonthBounds(dateStr) {
  const { year, month } = parseDateParts(dateStr);
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { start, end, daysInMonth: lastDay };
}

function dateObjectToDateStr(dateObj) {
  if (!dateObj) return getTodayDateStr();
  const d = new Date(dateObj);
  return formatUtcDate(d);
}

module.exports = {
  DATE_REGEX,
  isValidDateStr,
  getTodayDateStr,
  getWeekday,
  addDays,
  getDateRange,
  getMonthBounds,
  dateObjectToDateStr,
};
