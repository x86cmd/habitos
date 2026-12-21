import type * as WebHelpers from "@test/web";
import type * as PrintMode from "../index";

/** `isPrintSupported` é lido na carga do módulo, então ele é recarregado como web. */
function loadOnWeb() {
  let loaded!: { printMode: typeof PrintMode; restore: () => void };
  const print = jest.fn();
  let emit!: (type: string) => void;
  jest.isolateModules(() => {
    const web = require("@test/web") as typeof WebHelpers;
    const target = web.createEventTarget();
    emit = target.emit;
    const restore = web.mockWeb({ window: { ...target, print } });
    loaded = { restore, printMode: require("../index") as typeof PrintMode };
  });
  return { ...loaded, emit, print };
}

describe("printMode", () => {
  it("is off on native", () => {
    const { getIsPrinting, isPrintSupported, subscribeToPrinting } =
      jest.requireActual<typeof PrintMode>("../index");
    expect(isPrintSupported).toBe(false);
    expect(subscribeToPrinting(jest.fn())()).toBeUndefined();
    expect(getIsPrinting()).toBe(false);
  });

  it("follows the browser print events until the last listener leaves", () => {
    const { emit, printMode, restore } = loadOnWeb();
    const [first, second] = [jest.fn(), jest.fn()];
    const unsubscribeFirst = printMode.subscribeToPrinting(first);
    const unsubscribeSecond = printMode.subscribeToPrinting(second);

    emit("beforeprint");
    expect(printMode.getIsPrinting()).toBe(true);
    unsubscribeFirst();
    emit("afterprint");
    expect(printMode.getIsPrinting()).toBe(false);
    unsubscribeSecond();
    emit("beforeprint");
    restore();

    expect(printMode.getIsPrinting()).toBe(false);
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(2);
  });

  it("switches the layout before opening the print dialog", () => {
    jest.useFakeTimers();
    const { print, printMode, restore } = loadOnWeb();
    printMode.printPage();
    expect(printMode.getIsPrinting()).toBe(true);
    expect(print).not.toHaveBeenCalled();
    jest.runAllTimers();
    restore();
    jest.useRealTimers();
    expect(print).toHaveBeenCalled();
  });
});
