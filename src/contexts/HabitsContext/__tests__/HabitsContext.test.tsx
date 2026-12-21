import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as storage from "@services/habitsStorage";
import { buildHabitsData } from "@test/factories";
import { HabitsProvider, useHabits } from "../index";

async function renderHabits() {
  const view = await renderHook(() => useHabits(), { wrapper: HabitsProvider });
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
}

describe("HabitsContext", () => {
  it("loads stored data without writing it back", async () => {
    await storage.saveHabits(buildHabitsData());
    const save = jest.spyOn(storage, "saveHabits");
    const { result } = await renderHabits();
    expect(result.current.data).toEqual(buildHabitsData());
    expect(save).not.toHaveBeenCalled();
    save.mockRestore();
  });

  it("persists every change", async () => {
    const { result } = await renderHabits();
    await act(async () => result.current.addHabit("Ler"));
    const { id } = result.current.data.habits[0];
    await act(async () => {
      result.current.cycleMark(id, "2027-01-01");
      result.current.setNote("2027-01", "nota");
      result.current.renameHabit(id, "Estudar");
      result.current.addHabit("Correr");
      result.current.moveHabit(id, 1);
    });
    const stored = await storage.loadHabits();
    expect(stored.habits.map((habit) => habit.name)).toEqual(["Correr", "Estudar"]);
    expect(stored.marks).toEqual({ "2027-01-01": { [id]: 1 } });
    expect(stored.notes).toEqual({ "2027-01": "nota" });

    await act(async () => result.current.removeHabit(id));
    expect((await storage.loadHabits()).marks).toEqual({});
  });

  it("reloads when another tab changes the data", async () => {
    const subscribe = jest
      .spyOn(storage, "subscribeToExternalChanges")
      .mockReturnValue(() => undefined);
    const { result } = await renderHabits();
    await storage.saveHabits(buildHabitsData());
    const notify = subscribe.mock.calls[0][0];
    await act(async () => notify());
    await waitFor(() => expect(result.current.data.habits).toHaveLength(2));
    subscribe.mockRestore();
  });

  it("reports storage failures and recovers", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => undefined);
    const load = jest.spyOn(storage, "loadHabits").mockRejectedValueOnce(new Error("bloqueado"));
    const save = jest.spyOn(storage, "saveHabits").mockRejectedValueOnce(new Error("cheio"));
    const { result } = await renderHabits();
    expect(result.current.hasStorageError).toBe(true);
    await act(async () => result.current.addHabit("Ler"));
    expect(result.current.hasStorageError).toBe(true);
    await act(async () => result.current.addHabit("Correr"));
    expect(result.current.hasStorageError).toBe(false);
    [log, load, save].forEach((spy) => spy.mockRestore());
  });

  it("throws outside the provider", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(renderHook(() => useHabits())).rejects.toThrow("within a HabitsProvider");
    log.mockRestore();
  });
});
