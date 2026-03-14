const express = require("express");
const axios = require("axios");

const app = express();
const PORT = 3000;

/*
Servers
*/
const servers = [
  { url: "http://localhost:3001", weight: 3, connections: 0 },
  { url: "http://localhost:3002", weight: 2, connections: 0 },
  { url: "http://localhost:3003", weight: 1, connections: 0 }
];

/*
Choose algorithm
*/
//const algorithm = "round-robin";
 //const algorithm = "weighted";
 const algorithm = "least";


/*
Round Robin
*/
let rrIndex = 0;

function roundRobin() {
  const server = servers[rrIndex];
  rrIndex = (rrIndex + 1) % servers.length;
  return server;
}

/*
Weighted Round Robin
*/
let weightedPool = [];

servers.forEach(server => {
  for (let i = 0; i < server.weight; i++) {
    weightedPool.push(server);
  }
});

let weightedIndex = 0;

function weightedRoundRobin() {
  const server = weightedPool[weightedIndex];
  weightedIndex = (weightedIndex + 1) % weightedPool.length;
  return server;
}

/*
Least Connections
*/
function leastConnections() {

  let minServer = servers[0];

  for (let server of servers) {
    if (server.connections < minServer.connections) {
      minServer = server;
    }
  }

  return minServer;
}

/*
Request Handler
*/
app.get("/", async (req, res) => {

  let server;

  if (algorithm === "round-robin") {
    server = roundRobin();
  }
  else if (algorithm === "weighted") {
    server = weightedRoundRobin();
  }
  else if (algorithm === "least") {
    server = leastConnections();
  }
  else {
    return res.send("Invalid algorithm selected");
  }

  console.log("Selected Server:", server.url);

  try {

    server.connections++;

    const response = await axios.get(server.url);

    res.send(`
      <h2>Load Balancer Demo</h2>
      <p><b>Algorithm:</b> ${algorithm}</p>
      <p><b>Server Selected:</b> ${server.url}</p>
      <p><b>Response:</b> ${response.data}</p>
    `);

  } catch (error) {

    res.send("Server request failed");

  } finally {

    server.connections--;

  }

});

/*
Start server
*/
app.listen(PORT, () => {
  console.log(`Load Balancer running on http://localhost:${PORT}`);
});