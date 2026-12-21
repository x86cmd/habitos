import { act, renderHook } from "@testing-library/react-native";
import { toDayKey } from "@helpers/date";
import { usePeriod } from "../index";

const TODAY = new Date(2027, 0, 31);

describe("usePeriod", () => {
  it("moves by month and returns to today", async () => {
    const { result } = await renderHook(() => usePeriod(false, TODAY));
    expect(result.current.days).toHaveLength(31);
    await act(async () => result.current.goToNext());
    expect(toDayKey(result.current.cursor)).toBe("2027-02-28");
    await act(async () => result.current.goToToday());
    expect(result.current.cursor).toBe(TODAY);
  });

  it("moves by week", async () => {
    const { result } = await renderHook(() => usePeriod(true, TODAY));
    await act(async () => result.current.goToPrevious());
    expect(toDayKey(result.current.cursor)).toBe("2027-01-24");
    expect(result.current.days).toHaveLength(7);
  });
});
