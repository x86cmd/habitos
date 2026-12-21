import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildHabitsData } from "@test/factories";
import { createEventTarget, mockWeb } from "@test/web";
import {
  CORRUPTED_KEY,
  loadHabits,
  saveHabits,
  STORAGE_KEY,
  subscribeToExternalChanges,
} from "../index";

describe("habitsStorage", () => {
  it("keeps the key used by version 1, so existing data survives", () => {
    expect(STORAGE_KEY).toBe("habitos");
  });

  it("starts empty", async () => {
    expect((await loadHabits()).habits).toEqual([]);
  });

  it("round-trips data", async () => {
    await saveHabits(buildHabitsData());
    expect(await loadHabits()).toEqual(buildHabitsData());
  });

  it("keeps a copy of corrupted data instead of losing it", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => undefined);
    await AsyncStorage.setItem(STORAGE_KEY, "{quebrado");
    expect((await loadHabits()).habits).toEqual([]);
    expect(await AsyncStorage.getItem(CORRUPTED_KEY)).toBe("{quebrado");
    spy.mockRestore();
  });
});

describe("subscribeToExternalChanges", () => {
  it("does nothing on native", () => {
    expect(subscribeToExternalChanges(jest.fn())()).toBeUndefined();
  });

  it("reports only changes to the habits key, until unsubscribed", () => {
    const target = createEventTarget();
    const restore = mockWeb({ window: target });
    const onChange = jest.fn();
    const unsubscribe = subscribeToExternalChanges(onChange);
    target.emit("storage", { key: "outra" });
    target.emit("storage", { key: STORAGE_KEY });
    unsubscribe();
    target.emit("storage", { key: STORAGE_KEY });
    restore();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
