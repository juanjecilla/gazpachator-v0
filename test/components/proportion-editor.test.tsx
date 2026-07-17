import { describe, it, expect, afterEach, beforeEach } from "vitest"
import { render, screen, cleanup, fireEvent } from "@testing-library/react"
import { GazpachoProvider } from "@/contexts/gazpacho-context"
import { ProportionEditor } from "@/components/proportion-editor"
import { IngredientEditor } from "@/components/ingredient-editor"

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})

function renderEditor() {
  return render(
    <GazpachoProvider>
      <ProportionEditor />
      <IngredientEditor />
    </GazpachoProvider>,
  )
}

describe("ProportionEditor", () => {
  it("hides the percent inputs until custom mode is enabled", () => {
    renderEditor()

    expect(screen.getByTestId("proportion-editor")).toBeInTheDocument()
    expect(screen.queryByTestId("proportion-input-cucumber")).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId("use-custom-proportions-toggle"))

    expect(screen.getByTestId("proportion-tomato-base")).toBeInTheDocument()
    expect(screen.getByTestId("proportion-input-cucumber")).toBeInTheDocument()
    expect(screen.queryByTestId("proportion-input-tomato")).not.toBeInTheDocument()
  })

  it("editing a percent live-recomputes the ingredient amount", () => {
    renderEditor()
    fireEvent.click(screen.getByTestId("use-custom-proportions-toggle"))

    fireEvent.change(screen.getByTestId("proportion-input-cucumber"), { target: { value: "50" } })

    // 50% of the 1000 g tomato base.
    expect(screen.getByTestId("ingredient-input-cucumber")).toHaveValue(500)
  })

  it("reset restores the default proportions", () => {
    renderEditor()
    fireEvent.click(screen.getByTestId("use-custom-proportions-toggle"))

    fireEvent.change(screen.getByTestId("proportion-input-cucumber"), { target: { value: "80" } })
    expect(screen.getByTestId("ingredient-input-cucumber")).toHaveValue(800)

    fireEvent.click(screen.getByTestId("reset-proportions-button"))

    expect(screen.getByTestId("ingredient-input-cucumber")).toHaveValue(333)
  })
})
