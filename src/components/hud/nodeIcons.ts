import {
  Award,
  Box,
  CircuitBoard,
  Glasses,
  Hand,
  History,
  Mail,
  Monitor,
  PersonStanding,
  Radar,
  RectangleGoggles,
  Smartphone,
  Table2,
  type LucideIcon,
} from 'lucide-react'
import type { TravelNodeId } from '../../data/nodes'

export const NODE_ICONS: Record<TravelNodeId, LucideIcon> = {
  kinect: PersonStanding,
  leap_motion: Hand,
  arduino: CircuitBoard,
  interactive_table: Table2,
  desktop: Monitor,
  mobile: Smartphone,
  vr: RectangleGoggles,
  hololens: Glasses,
  holo_cube: Box,
  interactive_wall: Radar,
  certificates: Award,
  timeline: History,
  contact: Mail,
}
