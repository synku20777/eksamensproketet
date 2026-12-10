const crypto = require("node:crypto");

function sendError(res, status, code, message, fieldErrors) {
  res.statusCode = status;
  res.end(JSON.stringify({ error: { code, message, fieldErrors } }));
}

async function readForm(req) {
  const header = req.headers["content-type"] || "";
  if (header.split(";")[0].trim().toLowerCase() !== "application/json") return;

  // Collect the pieces of the form before trying to read the JSON.
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= 16_384) chunks.push(chunk);
  }
  if (size > 16_384) return;

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return;
  }
}

function text(value) {
  if (typeof value === "string") return value.trim();
  return "";
}

function penIsFull(data, pen) {
  // The active sow list tells us how many places in the pen are taken.
  const sowsInPen = data.sows.filter((sow) => sow.penId === pen.id);
  return sowsInPen.length >= pen.capacity;
}

function registerSow(body, data, res) {
  const tag = text(body.tag);
  const name = text(body.name);
  const penId = text(body.penId);
  const ageYears = body.ageYears;

  // Save a message for each box in the form that needs fixing.
  const fieldErrors = {};
  if (!tag) fieldErrors.tag = "Indtast et nummer.";
  if (!name) fieldErrors.name = "Indtast et navn.";
  if (!penId) fieldErrors.penId = "Vælg en sti.";
  if (!Number.isInteger(ageYears) || ageYears < 0) {
    fieldErrors.ageYears = "Indtast alderen i hele år, fra nul og op.";
  }
  if (Object.keys(fieldErrors).length) {
    return sendError(res, 422, "VALIDATION_ERROR", "Kontrollér oplysningerne.", fieldErrors);
  }

  // Each number belongs to one sow on this farm, even after departure.
  const allSows = data.sows.concat(data.departedSows || []);
  if (allSows.some((sow) => sow.tag === tag)) {
    return sendError(res, 409, "TAG_IN_USE", "Nummeret er allerede registreret.", {
      tag: "Brug et andet nummer.",
    });
  }

  const pen = data.pens.find((pen) => pen.id === penId);
  if (!pen) return sendError(res, 404, "PEN_NOT_FOUND", "Stien blev ikke fundet.");
  if (penIsFull(data, pen)) {
    return sendError(res, 409, "PEN_FULL", `Sti ${pen.code} er fuld.`, {
      penId: "Vælg en sti med ledig plads.",
    });
  }

  const sow = { id: "sow-" + crypto.randomUUID(), tag, name, ageYears, penId };
  data.sows.push(sow);
  return { sow };
}

function moveSow(body, data, sow, res) {
  const fromPenId = text(body.fromPenId);
  const toPenId = text(body.toPenId);
  const fieldErrors = {};
  if (!fromPenId) fieldErrors.fromPenId = "Den nuværende sti mangler.";
  if (!toPenId) fieldErrors.toPenId = "Vælg en sti.";
  if (Object.keys(fieldErrors).length) {
    return sendError(res, 422, "VALIDATION_ERROR", "Kontrollér oplysningerne.", fieldErrors);
  }

  const fromPen = data.pens.find((pen) => pen.id === sow.penId);
  const toPen = data.pens.find((pen) => pen.id === toPenId);
  if (!fromPen || !toPen) return sendError(res, 404, "PEN_NOT_FOUND", "Stien blev ikke fundet.");

  // Someone else may have moved the sow since the page loaded.
  if (sow.penId !== fromPenId) {
    return sendError(res, 409, "SOW_MOVED", "Soen er allerede flyttet til en anden sti.");
  }
  if (fromPenId === toPenId) {
    return sendError(res, 422, "SAME_PEN", "Soen står allerede i den valgte sti.");
  }

  // The movement rules depend on the barn each pen belongs to.
  const fromBarn = data.barns.find((barn) => barn.id === fromPen.barnId);
  const toBarn = data.barns.find((barn) => barn.id === toPen.barnId);
  const giltToFarrowing = fromBarn.type === "gilt" && toBarn.type === "farrowing";
  const farrowingToBreeding = fromBarn.type === "farrowing" && toBarn.type === "breeding";
  if (giltToFarrowing || farrowingToBreeding) {
    return sendError(res, 422, "MOVE_NOT_ALLOWED", "Soen må ikke flyttes mellem de to stalde.");
  }
  if (penIsFull(data, toPen)) {
    return sendError(res, 409, "PEN_FULL", `Sti ${toPen.code} er fuld.`, {
      toPenId: "Vælg en sti med ledig plads.",
    });
  }

  sow.penId = toPenId;
  return { sow };
}

function departSow(body, data, sow, res) {
  const reason = text(body.reason);
  if (!["died", "sold", "other"].includes(reason)) {
    return sendError(res, 422, "VALIDATION_ERROR", "Kontrollér oplysningerne.", {
      reason: "Vælg en afgangsårsag.",
    });
  }

  // Keep the record but take the sow out of the active farm and free its place.
  data.sows = data.sows.filter((item) => item.id !== sow.id);
  if (!data.departedSows) data.departedSows = [];
  data.departedSows.push({
    ...sow,
    penId: null,
    departureReason: reason,
    departedAt: new Date().toISOString(),
  });
  return { sowId: sow.id };
}

async function changeSow(req, res, pathname, store, authentication) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const register = pathname === "/api/sows";
  const route = pathname.match(/^\/api\/sows\/([^/]+)\/(move|depart)$/);
  if (!register && !route) return sendError(res, 404, "NOT_FOUND", "Siden blev ikke fundet.");

  try {
    const body = await readForm(req);
    const user = authentication.getRequestUser(req);
    if (!user) return sendError(res, 401, "AUTH_REQUIRED", "Log ind for at ændre gården.");

    // The signed-in account decides which farm can be changed.
    const savedFarm = store.findFarmById(user.farmId);
    if (!savedFarm || (user.role !== "owner" && user.role !== "employee")) {
      return sendError(res, 403, "FORBIDDEN", "Du har ikke adgang til at ændre gården.");
    }
    if (body === undefined) {
      return sendError(res, 400, "INVALID_JSON", "Anmodningen kunne ikke læses.");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return sendError(res, 422, "VALIDATION_ERROR", "Kontrollér oplysningerne.");
    }

    // Change a copy so a failed save leaves the original farm alone.
    const data = structuredClone(savedFarm);
    let reply;
    let status = 200;
    if (register) {
      reply = registerSow(body, data, res);
      status = 201;
    } else {
      const sowId = route[1];
      const sow = data.sows.find((sow) => sow.id === sowId);
      if (!sow) {
        const departed = (data.departedSows || []).some((sow) => sow.id === sowId);
        if (departed) return sendError(res, 409, "SOW_DEPARTED", "Soens afgang er allerede registreret.");
        return sendError(res, 404, "SOW_NOT_FOUND", "Soen blev ikke fundet.");
      }

      if (route[2] === "move") {
        reply = moveSow(body, data, sow, res);
      } else {
        reply = departSow(body, data, sow, res);
      }
    }
    if (!reply) return;

    // shortcut: check and save in one step in this server, use database transactions if several processes write.
    const farms = store.farms.map((farm) => farm === savedFarm ? data : farm);
    store.save({ users: store.users, farms, invites: store.invites });
    res.statusCode = status;
    res.end(JSON.stringify(reply));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, "INTERNAL_ERROR", "Handlingen kunne ikke gennemføres.");
  }
}

module.exports = changeSow;
