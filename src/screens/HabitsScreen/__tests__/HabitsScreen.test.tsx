import { fireEvent, screen } from "@testing-library/react-native";
import React from "react";
import * as compact from "@hooks/useIsCompact";
import * as printing from "@hooks/useIsPrinting";
import * as storage from "@services/habitsStorage";
import { buildHabitsData } from "@test/factories";
import { renderWithProviders } from "@test/renderWithProviders";
import { HabitsScreen } from "../index";

jest.mock("@hooks/useToday", () => {
  const today = new Date(2027, 0, 5);
  return { useToday: () => today };
});

const isCompact = jest.spyOn(compact, "useIsCompact");
const isPrinting = jest.spyOn(printing, "useIsPrinting");

async function renderScreen(data = buildHabitsData()) {
  await storage.saveHabits(data);
  await renderWithProviders(<HabitsScreen />);
  await screen.findByText("Janeiro 2027");
}

function press(name: string) {
  return fireEvent.press(screen.getByRole("button", { name }));
}

/** No mês o nome aparece nas duas faixas. */
function openEditor(name: string) {
  return fireEvent.press(screen.getAllByRole("button", { name: `Editar ${name}` })[0]);
}

beforeEach(() => {
  isCompact.mockReturnValue(false);
  isPrinting.mockReturnValue(false);
});

describe("HabitsScreen", () => {
  it("creates habits from a suggestion and from the form", async () => {
    await renderScreen(buildHabitsData({ habits: [], marks: {} }));
    await press("Ler 10 páginas");
    const input = screen.getByLabelText("Nome do novo hábito");
    await fireEvent.changeText(input, "Beber água");
    await press("Adicionar");
    await fireEvent.changeText(input, "   ");
    await press("Adicionar");
    const { habits } = await storage.loadHabits();
    expect(habits.map((habit) => habit.name)).toEqual(["Ler 10 páginas", "Beber água"]);
  });

  it("shows the whole month on wide screens and cycles a mark", async () => {
    await renderScreen();
    expect(screen.getAllByRole("button", { name: /^Ler, / })).toHaveLength(31);
    await press("Ler, 5 de janeiro: não feito");
    await press("Ler, 5 de janeiro: feito");
    expect(screen.getByRole("button", { name: "Ler, 5 de janeiro: fiz o mínimo" })).toBeTruthy();
    expect((await storage.loadHabits()).marks["2027-01-05"]).toEqual({ read: 2 });
  });

  it("shows one week on phones and moves between weeks", async () => {
    isCompact.mockReturnValue(true);
    await renderScreen();
    expect(screen.getAllByRole("button", { name: /^Ler, / })).toHaveLength(7);
    expect(screen.getByText("3 jan a 9 jan")).toBeTruthy();
    expect(screen.getByText("jan 2/31")).toBeTruthy();
    await press("Semana anterior");
    expect(screen.getByText("27 dez a 2 jan")).toBeTruthy();
    await press("Próxima semana");
    await press("Próxima semana");
    expect(screen.getByText("10 jan a 16 jan")).toBeTruthy();
    await press("Hoje");
    expect(screen.getByText("3 jan a 9 jan")).toBeTruthy();
  });

  it("keeps one note per month", async () => {
    await renderScreen();
    await press("Próximo mês");
    await fireEvent.changeText(screen.getByLabelText("Notas do mês"), "Fevereiro!");
    await press("Mês anterior");
    expect(screen.getByLabelText("Notas do mês").props.value).toBe("Começo do ano");
    expect((await storage.loadHabits()).notes["2027-02"]).toBe("Fevereiro!");
  });

  it("renames and reorders a habit", async () => {
    await renderScreen();
    await openEditor("Ler");
    await press("Descer");
    await fireEvent.changeText(screen.getByLabelText("Nome do hábito"), "Estudar");
    await press("Salvar");
    const { habits } = await storage.loadHabits();
    expect(habits.map((habit) => habit.name)).toEqual(["Correr", "Estudar"]);
  });

  it("closes the editor without changes on cancel", async () => {
    await renderScreen();
    await openEditor("Ler");
    await fireEvent.changeText(screen.getByLabelText("Nome do hábito"), "Outro");
    await press("Cancelar");
    expect(screen.queryByLabelText("Nome do hábito")).toBeNull();
    expect(await storage.loadHabits()).toEqual(buildHabitsData());
  });

  it("restores a removed habit with its history on undo", async () => {
    await renderScreen();
    await openEditor("Ler");
    await press("Excluir");
    expect((await storage.loadHabits()).habits).toHaveLength(1);
    await press("Desfazer");
    expect(await storage.loadHabits()).toEqual(buildHabitsData());
    expect(screen.queryByText("Desfazer")).toBeNull();
  });

  it("prints the month sheet without controls, even on phones", async () => {
    isCompact.mockReturnValue(true);
    isPrinting.mockReturnValue(true);
    await renderScreen();
    expect(screen.getAllByRole("button", { name: /^Ler, / })).toHaveLength(31);
    expect(screen.queryByText("Hoje")).toBeNull();
    expect(screen.queryByText("Adicionar")).toBeNull();
  });

  it("warns when saving fails", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => undefined);
    await renderScreen();
    const save = jest.spyOn(storage, "saveHabits").mockRejectedValue(new Error("cheio"));
    await press("Ler, 5 de janeiro: não feito");
    expect(await screen.findByText(/Não foi possível salvar/)).toBeTruthy();
    [log, save].forEach((spy) => spy.mockRestore());
  });
});
