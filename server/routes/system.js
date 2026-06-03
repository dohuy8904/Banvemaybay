import express from "express";
import si from "systeminformation";

const router = express.Router();

router.get("/stats", async (req, res) => {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const disk = await si.fsSize();

    const data = {
      cpu: Math.round(cpu.currentLoad),
      memory: Math.round((mem.active / mem.total) * 100),
      disk: Math.round(disk[0].use),
      latency: Math.floor(Math.random() * 50) + 10 // giả lập nhẹ cho UI đẹp
    };

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;