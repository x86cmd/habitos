import {
  addDays,
  addMonths,
  formatLongDay,
  formatMonthTitle,
  formatRange,
  getMonthDays,
  getWeekdayLetter,
  getWeekDays,
  isWeekend,
  toDayKey,
  toMonthKey,
} from "../index";

describe("date keys", () => {
  it("pads month and day", () => {
    expect(toDayKey(new Date(2027, 0, 5))).toBe("2027-01-05");
    expect(toMonthKey(new Date(2027, 0, 5))).toBe("2027-01");
  });
});

describe("getMonthDays", () => {
  it("returns every day of January 2027, starting on a Friday", () => {
    const days = getMonthDays(new Date(2027, 0, 10));
    expect(days).toHaveLength(31);
    expect(days[0].getDay()).toBe(5);
  });

  it("handles leap years", () => {
    expect(getMonthDays(new Date(2028, 1, 1))).toHaveLength(29);
  });
});

describe("getWeekDays", () => {
  it("crosses the year boundary, from Sunday to Saturday", () => {
    const keys = getWeekDays(new Date(2027, 0, 1)).map(toDayKey);
    expect(keys[0]).toBe("2026-12-27");
    expect(keys[6]).toBe("2027-01-02");
  });
});

describe("navigation", () => {
  it("clamps to the last day of shorter months", () => {
    expect(toDayKey(addMonths(new Date(2027, 0, 31), 1))).toBe("2027-02-28");
  });

  it("goes back across the year", () => {
    expect(toDayKey(addMonths(new Date(2027, 0, 15), -1))).toBe("2026-12-15");
    expect(toDayKey(addDays(new Date(2027, 0, 1), -1))).toBe("2026-12-31");
  });
});

describe("labels", () => {
  it("formats in Portuguese", () => {
    expect(formatMonthTitle(new Date(2027, 2, 1))).toBe("Março 2027");
    expect(formatLongDay(new Date(2027, 0, 5))).toBe("5 de janeiro");
    expect(formatRange(getWeekDays(new Date(2027, 0, 1)))).toBe("27 dez a 2 jan");
  });

  it("identifies weekends", () => {
    expect(isWeekend(new Date(2027, 0, 2))).toBe(true);
    expect(isWeekend(new Date(2027, 0, 3))).toBe(true);
    expect(isWeekend(new Date(2027, 0, 4))).toBe(false);
    expect(getWeekdayLetter(new Date(2027, 0, 3))).toBe("D");
  });
});
