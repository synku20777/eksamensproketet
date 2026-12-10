function sendFarm(req, res, store, authentication) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  const user = authentication.getRequestUser(req);
  if (!user) {
    res.statusCode = 401;
    res.end(JSON.stringify({
      error: { code: "AUTH_REQUIRED", message: "Log ind for at se gården." },
    }));
    return;
  }

  // The account tells us which farm to look up.
  const data = store.findFarmById(user.farmId);
  if (!data) {
    res.statusCode = 403;
    res.end(JSON.stringify({
      error: { code: "FORBIDDEN", message: "Du har ikke adgang til gården." },
    }));
    return;
  }

  res.end(JSON.stringify({
    farm: data.farm,
    barns: data.barns,
    pens: data.pens,
    sows: data.sows,
  }));
}

module.exports = sendFarm;
