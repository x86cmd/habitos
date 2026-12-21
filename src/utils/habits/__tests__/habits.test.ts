import { buildHabitsData } from "@test/factories";
import {
  addHabit,
  createEmptyData,
  createHabit,
  cycleMark,
  getMark,
  getMonthTotal,
  moveHabit,
  removeHabit,
  renameHabit,
  setNote,
} from "../index";

describe("cycleMark", () => {
  it("goes empty, done, minimum and back to empty", () => {
    let data = buildHabitsData({ marks: {} });
    data = cycleMark(data, "read", "2027-01-05");
    expect(getMark(data, "read", "2027-01-05")).toBe(1);
    data = cycleMark(data, "read", "2027-01-05");
    expect(getMark(data, "read", "2027-01-05")).toBe(2);
    data = cycleMark(data, "read", "2027-01-05");
    expect(data.marks).toEqual({});
  });

  it("keeps marks of other habits and does not mutate the input", () => {
    const data = buildHabitsData();
    const next = cycleMark(data, "run", "2027-01-01");
    expect(next.marks["2027-01-01"]).toEqual({ read: 1 });
    expect(data).toEqual(buildHabitsData());
  });
});

describe("getMonthTotal", () => {
  it("counts done and minimum, only within the month", () => {
    const data = buildHabitsData();
    expect(getMonthTotal(data, "read", new Date(2027, 0, 20))).toBe(2);
    expect(getMonthTotal(data, "run", new Date(2027, 0, 20))).toBe(1);
    expect(getMonthTotal(data, "read", new Date(2027, 1, 20))).toBe(1);
  });
});

describe("habit list", () => {
  it("creates habits with unique ids and trimmed names", () => {
    const [first, second] = [createHabit(" Ler "), createHabit("Ler")];
    expect(first.name).toBe("Ler");
    expect(first.id).not.toBe(second.id);
  });

  it("adds habits and ignores blank names", () => {
    const data = addHabit(createEmptyData(), { id: "a", name: "A" });
    expect(data.habits).toHaveLength(1);
    expect(addHabit(data, createHabit("  "))).toBe(data);
  });

  it("renames only the target and ignores blank names", () => {
    const data = buildHabitsData();
    const names = renameHabit(data, "read", " Estudar ").habits.map((habit) => habit.name);
    expect(names).toEqual(["Estudar", "Correr"]);
    expect(renameHabit(data, "read", " ")).toBe(data);
  });

  it("moves within the limits", () => {
    const data = buildHabitsData();
    expect(moveHabit(data, "read", 1).habits.map((habit) => habit.id)).toEqual(["run", "read"]);
    expect(moveHabit(data, "read", -1)).toBe(data);
    expect(moveHabit(data, "run", 1)).toBe(data);
    expect(moveHabit(data, "missing", 1)).toBe(data);
  });

  it("removes the habit with its marks only", () => {
    const data = removeHabit(buildHabitsData(), "read");
    expect(data.habits.map((habit) => habit.id)).toEqual(["run"]);
    expect(data.marks).toEqual({ "2027-01-01": { run: 2 } });
  });
});

describe("setNote", () => {
  it("stores the note and drops it when cleared", () => {
    const data = setNote(createEmptyData(), "2027-01", "oi");
    expect(data.notes).toEqual({ "2027-01": "oi" });
    expect(setNote(data, "2027-01", "").notes).toEqual({});
  });
});
