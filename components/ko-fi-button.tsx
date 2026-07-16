"use client"

import { Button } from "@/components/ui/button"
import { Heart, Coffee } from "lucide-react"

export function KoFiButton() {
  const handleKoFiClick = () => {
    window.open("https://ko-fi.com/juanjecilla", "_blank", "noopener,noreferrer")
  }

  return (
    <Button
      onClick={handleKoFiClick}
      className="bg-gradient-to-r from-red-500 to-pink-500 font-serif text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-red-600 hover:to-pink-600 hover:shadow-xl"
      size="sm"
    >
      <Coffee className="mr-2 h-4 w-4" />
      <Heart className="mr-1 h-3 w-3 fill-current" />
      Support Juanje
    </Button>
  )
}
