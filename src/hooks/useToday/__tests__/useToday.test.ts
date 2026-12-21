import { act, renderHook } from "@testing-library/react-native";
import { AppState } from "react-native";
import { toDayKey } from "@helpers/date";
import { useToday } from "../index";

afterEach(() => jest.useRealTimers());

describe("useToday", () => {
  it("updates when the app returns on another day", async () => {
    jest.useFakeTimers({ now: new Date(2027, 0, 1, 23, 50) });
    const spy = jest.spyOn(AppState, "addEventListener");
    const { result } = await renderHook(() => useToday());
    const notify = spy.mock.calls[0][1];
    const first = result.current;

    await act(async () => notify("active"));
    expect(result.current).toBe(first);

    jest.setSystemTime(new Date(2027, 0, 2, 7, 0));
    await act(async () => notify("background"));
    expect(result.current).toBe(first);
    await act(async () => notify("active"));
    expect(toDayKey(result.current)).toBe("2027-01-02");
    spy.mockRestore();
  });
});
