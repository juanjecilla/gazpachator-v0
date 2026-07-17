import { describe, it, expect, beforeEach } from "vitest"
import { StorageService } from "@/lib/storage-service"
import type { GazpachoState } from "@/contexts/gazpacho-context"

const sampleState: GazpachoState = {
  ingredients: [{ name: "tomato", amount: 1000, unit: "g", ratio: 1000 }],
  customRatios: {},
  currentRatioName: "Juanje's Original",
  totalVolume: 1.55,
  madeItCount: 3,
  language: "es",
}

describe("StorageService", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("is a singleton — constructing twice returns the same instance", () => {
    const a = new StorageService()
    const b = new StorageService()
    expect(a).toBe(b)
  })

  it("round-trips state through localStorage", () => {
    const storage = new StorageService()
    storage.saveState(sampleState)

    expect(storage.loadState()).toEqual(sampleState)
  })

  it("returns null when nothing is stored", () => {
    const storage = new StorageService()
    expect(storage.loadState()).toBeNull()
  })

  it("returns null on corrupted JSON instead of throwing", () => {
    localStorage.setItem("gazpacho-calculator-state", "{not json")
    const storage = new StorageService()

    expect(storage.loadState()).toBeNull()
  })

  it("increments the global counter starting from 0", () => {
    const storage = new StorageService()

    expect(storage.getGlobalCounter()).toBe(0)
    expect(storage.incrementGlobalCounter()).toBe(1)
    expect(storage.incrementGlobalCounter()).toBe(2)
    expect(storage.getGlobalCounter()).toBe(2)
  })
})
