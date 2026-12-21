import { renderHook } from "@testing-library/react-native";
import * as printing from "@hooks/useIsPrinting";
import { darkColors, lightColors } from "@styles/colors";
import { ThemeProvider, useThemeContext } from "../index";

const mockColorScheme = jest.fn();
jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({
  __esModule: true,
  default: () => mockColorScheme(),
}));

const isPrinting = jest.spyOn(printing, "useIsPrinting");

describe("ThemeContext", () => {
  it("follows the system, except on paper", async () => {
    mockColorScheme.mockReturnValue("dark");
    isPrinting.mockReturnValue(false);
    const { result, rerender } = await renderHook(() => useThemeContext(), {
      wrapper: ThemeProvider,
    });
    expect(result.current.colors).toBe(darkColors);

    isPrinting.mockReturnValue(true);
    await rerender({});
    expect(result.current.colors).toBe(lightColors);
  });

  it("throws outside the provider", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(renderHook(() => useThemeContext())).rejects.toThrow("within a ThemeProvider");
    spy.mockRestore();
  });
});
