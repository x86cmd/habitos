import { act, renderHook } from "@testing-library/react-native";
import { Dimensions } from "react-native";
import { MONTH_MIN_WIDTH, useIsCompact } from "../index";

function resize(width: number) {
  const size = { width, height: 800, scale: 1, fontScale: 1 };
  return act(async () => Dimensions.set({ window: size, screen: size }));
}

describe("useIsCompact", () => {
  it("follows the window width", async () => {
    const { result } = await renderHook(() => useIsCompact());
    await resize(MONTH_MIN_WIDTH - 1);
    expect(result.current).toBe(true);
    await resize(MONTH_MIN_WIDTH);
    expect(result.current).toBe(false);
  });
});
