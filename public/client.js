const socket = io();
const $ = (s) => document.querySelector(s);

let mode = null;
let code = null;
let name = null;

// Crear sala (Dios)
$("#create").onclick = () => {
  socket.emit("host:create_room", {}, (res) => {
    if (!res?.ok) return $("#msg").textContent = res?.error || "Error";
    mode = "host";
    code = res.code;
    $("#choice").style.display = "none";
    $("#host").style.display = "block";
    $("#h-code").textContent = code;
  });
};

// Unirse como jugador
$("#join").onclick = () => {
  code = $("#code").value.trim().toUpperCase();
  name = $("#name").value.trim();
  socket.emit("room:join", { code, name }, (res) => {
    if (!res?.ok) return $("#msg").textContent = res?.error || "Error";
    mode = "player";
    $("#choice").style.display = "none";
    $("#player").style.display = "block";
    $("#p-code").textContent = code;
  });
};

// Configuración de roles
function config() {
  return {
    asesinos: +$("#r-asesinos").value || 0,
    sherif: +$("#r-sherif").value || 0,
    doctor: +$("#r-doctor").value || 0,
    stripper: 0, cupido: 0, carnicero: 0
  };
}
$("#save").onclick = () => socket.emit("host:update_config", { code, config: config() });
$("#start").onclick = () => socket.emit("host:start", { code });
$("#reshuffle").onclick = () => socket.emit("host:reshuffle", { code });

// Actualizaciones en tiempo real
socket.on("room:update", (snap) => {
  const list = snap.players.map(p => `<li>${p.name}</li>`).join("");
  if (mode === "host") $("#h-players").innerHTML = list;
  if (mode === "player") $("#p-players").innerHTML = list;
});

socket.on("host:assignments", ({ players }) => {
  const rows = players.map(p => `<tr><td>${p.name}</td><td>${p.role}</td></tr>`).join("");
  $("#assign-body").innerHTML = rows;
  $("#assign").style.display = "table";
});

socket.on("role:your", ({ role }) => { $("#my-role").textContent = role; });
socket.on("room:closed", () => { $("#host").style.display="none"; $("#player").style.display="none"; $("#closed").style.display="block"; });
