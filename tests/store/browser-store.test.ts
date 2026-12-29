import { beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserStore, damagedKey, storeKey } from "@/lib/store/browser-store";
import { emptyState, type StoreState } from "@/lib/store/schema";
import { FakeStorage } from "../support/storage";

let device: FakeStorage;
let tab: FakeStorage;
const open = (mode: "live" | "demo" = "live") => new BrowserStore(mode, () => ({ device, tab }));
const withRegion = (region: string) => (state: StoreState) => ({
  ...state,
  settings: { ...state.settings, region },
});

beforeEach(() => {
  device = new FakeStorage();
  tab = new FakeStorage();
});

describe("browser store", () => {
  it("starts empty and writes nothing until something changes", () => {
    const store = open();
    expect(store.getSnapshot().state).toEqual(emptyState());
    expect(device.length + tab.length).toBe(0);
  });

  it("saves on this device by default and reads it back", () => {
    open().update(withRegion("ie"));
    expect(open().getSnapshot().state.settings.region).toBe("ie");
    expect(tab.length).toBe(0);
  });

  it("tells listeners about a change, and stops after unsubscribe", () => {
    const store = open();
    const listener = vi.fn();
    const stop = store.subscribe(listener);
    store.update(withRegion("ie"));
    stop();
    store.update(withRegion("us"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps live and demo data apart", () => {
    open("demo").update(withRegion("us"));
    expect(open("live").getSnapshot().state.settings.region).toBeNull();
  });

  it("never lets the demo leave its tab, whatever happens in between", () => {
    const store = open("demo");
    store.update(withRegion("us"));
    store.setPersistence("device");
    store.clear();
    store.update(withRegion("ie"));
    open("demo").update(withRegion("nz"));
    expect(device.length).toBe(0);
    expect(tab.getItem(storeKey("demo"))).toContain('"nz"');
    // Something left on the device by accident isn't picked up either.
    tab.clear();
    device.setItem(storeKey("demo"), JSON.stringify(withRegion("au")(emptyState())));
    expect(open("demo").getSnapshot().state.settings.region).toBeNull();
    expect(open("demo").getSnapshot().persistence).toBe("tab");
  });

  it("moves everything when the person chooses to keep data for this tab only", () => {
    const store = open();
    store.update(withRegion("ie"));
    store.setPersistence("tab");
    expect(device.getItem(storeKey("live"))).toBeNull();
    expect(tab.getItem(storeKey("live"))).toContain('"ie"');
    expect(open().getSnapshot().persistence).toBe("tab");
  });

  it("reports a failed save but keeps the change in memory", () => {
    device.refuseWrites = true;
    const store = open();
    store.update(withRegion("ie"));
    expect(store.getSnapshot().saveFailed).toBe(true);
    expect(store.getSnapshot().state.settings.region).toBe("ie");
  });

  it("does not lose data when the move to the other storage fails", () => {
    const store = open();
    store.update(withRegion("ie"));
    tab.refuseWrites = true;
    store.setPersistence("tab");
    expect(store.getSnapshot().persistence).toBe("device");
    expect(device.getItem(storeKey("live"))).toContain('"ie"');
  });

  it("works when the browser blocks storage altogether", () => {
    const store = new BrowserStore("live", () => {
      throw new DOMException("Blocked", "SecurityError");
    });
    store.update(withRegion("ie"));
    expect(store.getSnapshot()).toMatchObject({ saveFailed: true });
    expect(store.getSnapshot().state.settings.region).toBe("ie");
  });

  it.each([
    ["broken JSON", "{oops"],
    ["a document with the wrong shape", JSON.stringify({ schemaVersion: 1, results: "none" })],
  ])("sets %s aside instead of dropping it", (_label, text) => {
    device.setItem(storeKey("live"), text);
    const store = open();
    expect(store.getSnapshot().state).toEqual(emptyState());
    expect(store.getSnapshot().damaged).toBe(text);
    expect(device.getItem(damagedKey("live"))).toBe(text);
    store.dismissDamaged();
    expect(store.getSnapshot().damaged).toBeNull();
    expect(device.length).toBe(0);
  });

  it("deletes every trace, including set-aside documents", () => {
    device.setItem(storeKey("live"), "{oops");
    const store = open();
    store.getSnapshot();
    store.update(withRegion("ie"));
    store.clear();
    expect(device.length + tab.length).toBe(0);
    expect(store.getSnapshot().state).toEqual(emptyState());
  });

  it("picks up a change made in another tab", () => {
    const first = open();
    first.getSnapshot();
    open().update(withRegion("ie"));
    first.refresh();
    expect(first.getSnapshot().state.settings.region).toBe("ie");
  });
});
