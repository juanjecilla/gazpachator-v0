import { describe, it, expect, beforeEach, vi, afterEach } from "vitest"
import { StorageService } from "@/lib/storage-service"
import type { GazpachoState } from "@/contexts/gazpacho-context"

const STORAGE_KEY = "gazpacho-calculator-state"

const sampleState: GazpachoState = {
  ingredients: [{ name: "tomato", amount: 1000, unit: "g", ratio: 1000 }],
  customRatios: {},
  currentRatioName: "Juanje's Original",
  totalVolume: 1.55,
  customProportions: { cucumber: 33.3, garlic: 1.2 },
  isCustomMode: false,
  madeItCount: 3,
  hasMadeIt: true,
  language: "es",
  savedRecipes: [
    {
      id: "abc-123",
      name: "My Batch",
      createdAt: "2026-07-17T00:00:00.000Z",
      ingredients: [{ name: "tomato", amount: 1000, unit: "g", ratio: 1000 }],
      currentRatioName: "Juanje's Original",
      notes: "extra garlic",
    },
  ],
  favoriteIds: ["abc-123"],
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

  it("increments the global counter starting from 0", () => {
    const storage = new StorageService()

    expect(storage.getGlobalCounter()).toBe(0)
    expect(storage.incrementGlobalCounter()).toBe(1)
    expect(storage.incrementGlobalCounter()).toBe(2)
    expect(storage.getGlobalCounter()).toBe(2)
  })

  describe("loadState validation", () => {
    let warn: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    })

    afterEach(() => {
      warn.mockRestore()
    })

    it("returns null on corrupt JSON instead of throwing", () => {
      localStorage.setItem(STORAGE_KEY, "{not json")
      const storage = new StorageService()

      expect(storage.loadState()).toBeNull()
    })

    it("returns {} when the payload is not an object", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(["not", "an", "object"]))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
      expect(warn).toHaveBeenCalled()
    })

    it("keeps only the valid fields from a partial payload", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ madeItCount: 7, language: "fr" }))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({ madeItCount: 7, language: "fr" })
    })

    it("drops wrong-typed fields and warns, keeping the good ones", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ingredients: "not-an-array",
          customRatios: [],
          currentRatioName: 42,
          totalVolume: "big",
          madeItCount: 5,
          hasMadeIt: "yes",
          language: "klingon",
        }),
      )
      const storage = new StorageService()

      // Only the well-formed field survives; everything else is dropped.
      expect(storage.loadState()).toEqual({ madeItCount: 5 })
      expect(warn).toHaveBeenCalled()
    })

    it("drops an ingredients array whose entries are malformed", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ingredients: [{ name: "tomato", amount: "lots" }] }),
      )
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
    })

    it("accepts a fully valid payload unchanged", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleState))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual(sampleState)
      expect(warn).not.toHaveBeenCalled()
    })
  })

  describe("recipe-history validation", () => {
    let warn: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    })

    afterEach(() => {
      warn.mockRestore()
    })

    it("round-trips saved recipes and favorites", () => {
      const storage = new StorageService()
      storage.saveState(sampleState)

      const loaded = storage.loadState()
      expect(loaded?.savedRecipes).toEqual(sampleState.savedRecipes)
      expect(loaded?.favoriteIds).toEqual(["abc-123"])
    })

    it("keeps a recipe without notes", () => {
      const storage = new StorageService()
      const noNotes = {
        savedRecipes: [
          {
            id: "id-1",
            name: "Plain",
            createdAt: "2026-07-17T00:00:00.000Z",
            ingredients: [{ name: "tomato", amount: 1000, unit: "g", ratio: 1000 }],
            currentRatioName: "Juanje's Original",
          },
        ],
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(noNotes))

      expect(storage.loadState()?.savedRecipes).toEqual(noNotes.savedRecipes)
      expect(warn).not.toHaveBeenCalled()
    })

    it("drops savedRecipes with malformed entries", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ savedRecipes: [{ id: 1, name: "bad" }], madeItCount: 4 }),
      )
      const storage = new StorageService()

      const loaded = storage.loadState()
      expect(loaded).toEqual({ madeItCount: 4 })
      expect(warn).toHaveBeenCalled()
    })

    it("drops a recipe whose ingredients are malformed", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          savedRecipes: [
            {
              id: "id-1",
              name: "Bad ings",
              createdAt: "2026-07-17T00:00:00.000Z",
              ingredients: [{ name: "tomato", amount: "lots" }],
              currentRatioName: "Juanje's Original",
            },
          ],
        }),
      )
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
    })

    it("drops favoriteIds that are not a string array", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ favoriteIds: [1, 2, 3] }))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
      expect(warn).toHaveBeenCalled()
    })
  })

  describe("custom-proportions validation", () => {
    let warn: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
      warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    })

    afterEach(() => {
      warn.mockRestore()
    })

    it("keeps a valid customProportions map and isCustomMode flag", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ customProportions: { cucumber: 40, garlic: 1.5 }, isCustomMode: true }),
      )
      const storage = new StorageService()

      const loaded = storage.loadState()
      expect(loaded?.customProportions).toEqual({ cucumber: 40, garlic: 1.5 })
      expect(loaded?.isCustomMode).toBe(true)
    })

    it("drops customProportions when a value is not a finite number", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ customProportions: { cucumber: "lots" }, madeItCount: 2 }),
      )
      const storage = new StorageService()

      const loaded = storage.loadState()
      expect(loaded?.customProportions).toBeUndefined()
      expect(loaded?.madeItCount).toBe(2)
      expect(warn).toHaveBeenCalled()
    })

    it("drops customProportions when it is an array", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ customProportions: [1, 2, 3] }))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
      expect(warn).toHaveBeenCalled()
    })

    it("drops isCustomMode when it is not a boolean", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ isCustomMode: "yes" }))
      const storage = new StorageService()

      expect(storage.loadState()).toEqual({})
      expect(warn).toHaveBeenCalled()
    })
  })

  describe("user-made-it flag", () => {
    it("defaults to false and flips to true once set", () => {
      const storage = new StorageService()

      expect(storage.getUserMadeIt()).toBe(false)
      storage.setUserMadeIt()
      expect(storage.getUserMadeIt()).toBe(true)
    })
  })

  describe("schema versioning", () => {
    it("stamps the current version on first run", () => {
      const storage = new StorageService()
      storage.migrate()

      expect(localStorage.getItem("gazpacho-storage-version")).toBe("1")
    })

    it("leaves an already-current version untouched", () => {
      localStorage.setItem("gazpacho-storage-version", "1")
      const storage = new StorageService()
      storage.migrate()

      expect(localStorage.getItem("gazpacho-storage-version")).toBe("1")
    })
  })
})
