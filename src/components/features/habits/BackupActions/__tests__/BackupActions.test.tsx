import { fireEvent, screen } from "@testing-library/react-native";
import React from "react";
import * as backupFile from "@services/backupFile";
import { buildHabitsData } from "@test/factories";
import { renderWithProviders } from "@test/renderWithProviders";
import { BackupActions } from "../index";

jest.mock("@services/backupFile", () => ({
  isBackupSupported: true,
  downloadBackup: jest.fn(),
  pickBackup: jest.fn(),
}));

const pickBackup = jest.mocked(backupFile.pickBackup);
const current = buildHabitsData();

async function renderActions() {
  const props = { onRestore: jest.fn(), onMessage: jest.fn() };
  await renderWithProviders(<BackupActions data={current} {...props} />);
  return props;
}

describe("BackupActions", () => {
  it("saves the current data", async () => {
    await renderActions();
    await fireEvent.press(screen.getByRole("button", { name: "Salvar backup" }));
    expect(backupFile.downloadBackup).toHaveBeenCalledWith(current);
  });

  it("restores a backup and can undo it", async () => {
    const other = buildHabitsData({ notes: {} });
    pickBackup.mockResolvedValue(JSON.stringify(other));
    const { onRestore, onMessage } = await renderActions();
    await fireEvent.press(screen.getByRole("button", { name: "Abrir backup" }));
    expect(onRestore).toHaveBeenCalledWith(other);
    onMessage.mock.calls[0][0].onUndo();
    expect(onRestore).toHaveBeenLastCalledWith(current);
  });

  it("keeps the data when cancelled", async () => {
    pickBackup.mockResolvedValue(null);
    const { onRestore, onMessage } = await renderActions();
    await fireEvent.press(screen.getByRole("button", { name: "Abrir backup" }));
    expect(onRestore).not.toHaveBeenCalled();
    expect(onMessage).not.toHaveBeenCalled();
  });

  it("explains when the file is not a backup", async () => {
    const spy = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    pickBackup.mockResolvedValue("nada");
    const { onRestore, onMessage } = await renderActions();
    await fireEvent.press(screen.getByRole("button", { name: "Abrir backup" }));
    expect(onRestore).not.toHaveBeenCalled();
    expect(onMessage).toHaveBeenCalledWith({ text: "Este arquivo não é um backup do Hábitos." });
    spy.mockRestore();
  });
});
