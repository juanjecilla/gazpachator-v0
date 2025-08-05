import type { GazpachoState } from "@/contexts/gazpacho-context"

// Singleton pattern for storage management
export class StorageService {
  private static instance: StorageService
  private readonly STORAGE_KEY = "gazpacho-calculator-state"

  constructor() {
    if (StorageService.instance) {
      return StorageService.instance
    }
    StorageService.instance = this
  }

  saveState(state: GazpachoState): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.warn("Failed to save state to localStorage:", error)
    }
  }

  loadState(): Partial<GazpachoState> | null {
    if (typeof window === "undefined") return null

    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch (error) {
      console.warn("Failed to load state from localStorage:", error)
      return null
    }
  }

  incrementGlobalCounter(): number {
    if (typeof window === "undefined") return 0

    const current = Number.parseInt(localStorage.getItem("gazpacho-global-counter") || "0")
    const newCount = current + 1
    localStorage.setItem("gazpacho-global-counter", newCount.toString())
    return newCount
  }

  getGlobalCounter(): number {
    if (typeof window === "undefined") return 0

    return Number.parseInt(localStorage.getItem("gazpacho-global-counter") || "0")
  }
}
