package harbor

data class Ship(val name: String, val draft: Double)

fun heaviest(ships: List<Ship>): Ship? {
    var best: Ship? = null
    for (s in ships) {
        if (best == null || s.draft > best.draft) best = s
    }
    return best
}

class Harbor(private val depth: Double) {
    fun canDock(ship: Ship): Boolean {
        val margin = 0.8
        return ship.draft + margin <= depth
    }

    fun dockable(ships: List<Ship>): List<Ship> {
        return ships.filter { canDock(it) }
    }
}

fun shipLine(ship: Ship): String {
    val draft = String.format("%.1f", ship.draft)
    val line = "${ship.name} draws $draft m"
    return line
}

fun lightest(ships: List<Ship>): Ship? {
    return ships.minByOrNull { it.draft }
}
