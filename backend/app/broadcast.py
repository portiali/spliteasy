from broadcaster import Broadcast

# In-memory transport for testing, use Redis for production: "redis://localhost:6379"
broadcaster = Broadcast("memory://")

async def setup_broadcast():
    await broadcaster.connect()

async def shutdown_broadcast():
    await broadcaster.disconnect()
