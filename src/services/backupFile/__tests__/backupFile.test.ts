import { buildHabitsData } from "@test/factories";
import { createEventTarget, mockWeb } from "@test/web";
import { downloadBackup, pickBackup } from "../index";

let restore: () => void;
afterEach(() => restore());

describe("downloadBackup", () => {
  it("downloads a dated JSON file and releases the URL", () => {
    jest.useFakeTimers();
    const link = { click: jest.fn(), href: "", download: "" };
    const url = { createObjectURL: jest.fn(() => "blob:1"), revokeObjectURL: jest.fn() };
    restore = mockWeb({ document: { createElement: () => link }, URL: url, Blob: jest.fn() });

    downloadBackup(buildHabitsData(), new Date(2027, 0, 5));
    jest.runAllTimers();
    jest.useRealTimers();

    expect(link).toMatchObject({ href: "blob:1", download: "habitos-2027-01-05.json" });
    expect(link.click).toHaveBeenCalled();
    expect(url.revokeObjectURL).toHaveBeenCalledWith("blob:1");
  });
});

describe("pickBackup", () => {
  function openPicker(files: { text: () => Promise<string> }[] = []) {
    const input = { ...createEventTarget(), click: jest.fn(), files };
    restore = mockWeb({ document: { createElement: () => input } });
    return { input, result: pickBackup() };
  }

  it("resolves with the file content", async () => {
    const { input, result } = openPicker([{ text: async () => "conteudo" }]);
    input.emit("change");
    await expect(result).resolves.toBe("conteudo");
  });

  it.each(["cancel", "change"])("resolves with null on %s without a file", async (event) => {
    const { input, result } = openPicker();
    input.emit(event);
    await expect(result).resolves.toBeNull();
  });

  it("rejects when the file cannot be read", async () => {
    const { input, result } = openPicker([{ text: () => Promise.reject(new Error("falha")) }]);
    input.emit("change");
    await expect(result).rejects.toThrow("falha");
  });
});
