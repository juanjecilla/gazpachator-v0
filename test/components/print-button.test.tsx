import { describe, it, expect, vi, afterEach, beforeEach } from "vitest"
import { render, screen, cleanup, fireEvent } from "@testing-library/react"
import { GazpachoProvider } from "@/contexts/gazpacho-context"
import { PrintButton } from "@/components/print-button"

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("PrintButton", () => {
  it("renders the print recipe button", () => {
    render(
      <GazpachoProvider>
        <PrintButton />
      </GazpachoProvider>,
    )

    expect(screen.getByTestId("print-recipe-button")).toBeInTheDocument()
  })

  it("calls window.print when clicked", () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {})

    render(
      <GazpachoProvider>
        <PrintButton />
      </GazpachoProvider>,
    )

    fireEvent.click(screen.getByTestId("print-recipe-button"))

    expect(printSpy).toHaveBeenCalledTimes(1)
  })
})
