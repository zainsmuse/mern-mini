const mongoose = require("mongoose");

let connPromise = null;
async function connect() {
  if (mongoose.connection.readyState === 1) return true;
  if (!connPromise) {
    connPromise = mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  }
  try { await connPromise; } catch (e) { connPromise = null; throw e; }
  return mongoose.connection.readyState === 1;
}
const Item = mongoose.models.Item || mongoose.model("Item", new mongoose.Schema({ text: String }, { timestamps: true }));
const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS" };
const reply = (statusCode, body) => ({ statusCode, headers, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return reply(200, {});
  let path = event.path || "";
  path = path.replace(/^\/.netlify\/functions\/api/, "").replace(/^\/api/, "");
  if (!path) path = "/";
  try {
    if (event.httpMethod === "GET" && path === "/health") {
      let db = "disconnected";
      try { if (await connect()) db = "connected"; } catch (e) { db = "disconnected"; }
      return reply(200, { api: "ok", db });
    }
    await connect();
    if (event.httpMethod === "GET" && path === "/items") {
      return reply(200, await Item.find().sort({ createdAt: -1 }));
    }
    if (event.httpMethod === "POST" && path === "/items") {
      const body = JSON.parse(event.body || "{}");
      if (!body.text) return reply(400, { error: "text required" });
      return reply(201, await Item.create({ text: body.text }));
    }
    const del = path.match(/^\/items\/(.+)$/);
    if (event.httpMethod === "DELETE" && del) {
      await Item.findByIdAndDelete(decodeURIComponent(del[1]));
      return reply(200, { deleted: true });
    }
    return reply(404, { error: "not found", path });
  } catch (e) {
    return reply(500, { error: e.message });
  }
};
