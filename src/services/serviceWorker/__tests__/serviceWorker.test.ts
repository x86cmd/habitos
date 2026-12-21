import { mockWeb } from "@test/web";
import { registerServiceWorker } from "../index";

describe("registerServiceWorker", () => {
  it("registers only on the published web app", async () => {
    const register = jest.fn().mockResolvedValue({});
    const serviceWorker = { register };
    await registerServiceWorker(false);

    const restore = mockWeb({ navigator: { serviceWorker } });
    await registerServiceWorker();
    expect(register).not.toHaveBeenCalled();
    await registerServiceWorker(false);
    restore();

    expect(register).toHaveBeenCalledWith("sw.js");
  });

  it("logs and carries on when registration fails", async () => {
    const spy = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const register = jest.fn().mockRejectedValue(new Error("bloqueado"));
    const restore = mockWeb({ navigator: { serviceWorker: { register } } });
    await expect(registerServiceWorker(false)).resolves.toBeUndefined();
    restore();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
