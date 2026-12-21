import { act, renderHook } from "@testing-library/react-native";
import { TOAST_DURATION_MS, useToast } from "../index";

afterEach(() => jest.useRealTimers());

describe("useToast", () => {
  it("hides the message after a while", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useToast());
    await act(async () => result.current.showToast({ text: "oi" }));
    expect(result.current.toast?.text).toBe("oi");
    await act(async () => jest.advanceTimersByTime(TOAST_DURATION_MS));
    expect(result.current.toast).toBeNull();
  });
});
