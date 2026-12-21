import { createLogger, toErrorMessage } from "../index";

describe("createLogger", () => {
  it.each(["info", "warn", "error"] as const)("prefixes the scope on %s", (level) => {
    const spy = jest.spyOn(console, level).mockImplementation(() => undefined);
    createLogger("Teste")[level]("falhou", { id: 1 });
    createLogger("Teste")[level]("de novo");
    expect(spy).toHaveBeenNthCalledWith(1, "[Teste] falhou", { id: 1 });
    expect(spy).toHaveBeenNthCalledWith(2, "[Teste] de novo", {});
    spy.mockRestore();
  });
});

describe("toErrorMessage", () => {
  it("reads Error messages and falls back otherwise", () => {
    expect(toErrorMessage(new Error("oi"))).toBe("oi");
    expect(toErrorMessage("texto")).toBe("Unknown error");
  });
});
