import { MotionConfig } from "motion/react"
import AppRoutes from "./routes/AppRoutes"

export default function App() {
  // Respecte le réglage « réduire les animations » du système
  return (
    <MotionConfig reducedMotion="user">
      <AppRoutes />
    </MotionConfig>
  )
}
