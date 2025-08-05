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
      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-serif shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105"
      size="sm"
    >
      <Coffee className="w-4 h-4 mr-2" />
      <Heart className="w-3 h-3 mr-1 fill-current" />
      Support Juanje
    </Button>
  )
}
