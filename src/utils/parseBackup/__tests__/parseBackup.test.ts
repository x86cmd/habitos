import { buildHabitsData } from "@test/factories";
import { parseBackup } from "../index";

describe("parseBackup", () => {
  it("round-trips valid data", () => {
    const data = buildHabitsData();
    expect(parseBackup(JSON.stringify(data))).toEqual(data);
  });

  it("drops invalid entries", () => {
    const habits = [
      { id: "a", name: " A " },
      { id: "a", name: "Repetido" },
      { id: "b", name: " " },
      { id: 3, name: "C" },
      null,
    ];
    const marks = {
      "2027-01-01": { a: 1, b: 1 },
      "2027-01-02": { a: 9 },
      "2027-01-03": null,
      ontem: { a: 1 },
    };
    const notes = { "2027-01": "ok", janeiro: "x", "2027-02": 5 };
    expect(parseBackup(JSON.stringify({ version: 1, habits, marks, notes }))).toEqual({
      version: 1,
      habits: [{ id: "a", name: "A" }],
      marks: { "2027-01-01": { a: 1 } },
      notes: { "2027-01": "ok" },
    });
  });

  it("accepts a backup without marks or notes", () => {
    expect(parseBackup('{"version":1,"habits":[]}')).toMatchObject({ marks: {}, notes: {} });
  });

  it.each(["nada", "null", "[]", '{"foo":1}', '{"version":2,"habits":[]}', '{"version":1}'])(
    "rejects %s",
    (text) => {
      expect(() => parseBackup(text)).toThrow();
    }
  );
});
